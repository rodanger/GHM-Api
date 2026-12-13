import logging
import os
from io import BytesIO

from django.conf import settings
from django.db.models.signals import pre_save, post_save
from django.dispatch import receiver

from .models import Beverage, Cleaner

logger = logging.getLogger(__name__)


def _is_external(url):
    """Return True if url is a non-empty external URL (not already served from /media/)."""
    return bool(url) and not url.startswith('/media/')


def _cache_logo(pk, url, prefix):
    """
    Download the image at `url`, resize to max 200×200, save as PNG under
    MEDIA_ROOT/brand_logos/{prefix}_{pk}.png, and return the local media URL.
    Returns None on any failure so the caller can keep the original URL.
    """
    try:
        import requests
        from PIL import Image

        headers = {'User-Agent': 'Mozilla/5.0 (compatible; GHM-LogoCache/1.0)'}
        resp = requests.get(url, timeout=10, stream=True, headers=headers)
        resp.raise_for_status()

        img = Image.open(BytesIO(resp.content)).convert('RGBA')
        img.thumbnail((200, 200), Image.LANCZOS)

        logos_dir = os.path.join(settings.MEDIA_ROOT, 'brand_logos')
        os.makedirs(logos_dir, exist_ok=True)

        filename = f"{prefix}_{pk}.png"
        img.save(os.path.join(logos_dir, filename), 'PNG')

        return f"{settings.MEDIA_URL}brand_logos/{filename}"

    except Exception as exc:
        logger.warning("Logo cache failed for %s_%s (%s): %s", prefix, pk, url, exc)
        return None


# ── Beverage ──────────────────────────────────────────────────────────────────

@receiver(pre_save, sender=Beverage)
def beverage_pre_save(sender, instance, **kwargs):
    """Snapshot the current image_url so post_save can detect changes."""
    if instance.pk:
        try:
            instance._original_image_url = (
                Beverage.objects.values_list('image_url', flat=True).get(pk=instance.pk)
            )
        except Beverage.DoesNotExist:
            instance._original_image_url = None
    else:
        instance._original_image_url = None


@receiver(post_save, sender=Beverage)
def beverage_post_save(sender, instance, **kwargs):
    """After save, download and localise image_url if it points to an external URL."""
    url = instance.image_url
    if not _is_external(url):
        return
    if url == getattr(instance, '_original_image_url', None):
        return  # URL unchanged — already cached or nothing to do

    local_url = _cache_logo(instance.pk, url, 'bev')
    if local_url:
        # Use queryset update to avoid re-triggering signals
        Beverage.objects.filter(pk=instance.pk).update(image_url=local_url)
        instance.image_url = local_url


# ── Cleaner ───────────────────────────────────────────────────────────────────

@receiver(pre_save, sender=Cleaner)
def cleaner_pre_save(sender, instance, **kwargs):
    """Snapshot the current image_url so post_save can detect changes."""
    if instance.pk:
        try:
            instance._original_image_url = (
                Cleaner.objects.values_list('image_url', flat=True).get(pk=instance.pk)
            )
        except Cleaner.DoesNotExist:
            instance._original_image_url = None
    else:
        instance._original_image_url = None


@receiver(post_save, sender=Cleaner)
def cleaner_post_save(sender, instance, **kwargs):
    """After save, download and localise image_url if it points to an external URL."""
    url = instance.image_url
    if not _is_external(url):
        return
    if url == getattr(instance, '_original_image_url', None):
        return

    local_url = _cache_logo(instance.pk, url, 'cln')
    if local_url:
        Cleaner.objects.filter(pk=instance.pk).update(image_url=local_url)
        instance.image_url = local_url
