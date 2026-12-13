from django.core.management.base import BaseCommand

from app.models import Beverage, Cleaner
from app.signals import _cache_logo


class Command(BaseCommand):
    help = "Download and cache external brand logo images for all Beverage and Cleaner records."

    def add_arguments(self, parser):
        parser.add_argument(
            "--dry-run",
            action="store_true",
            help="List rows that would be processed without downloading anything.",
        )

    def handle(self, *args, **options):
        dry_run = options["dry_run"]

        bev_qs = Beverage.objects.filter(image_url__startswith="http")
        cln_qs = Cleaner.objects.filter(image_url__startswith="http")

        self.stdout.write(
            f"Found {bev_qs.count()} beverage(s) and {cln_qs.count()} cleaner(s) with external image URLs."
        )

        if dry_run:
            for b in bev_qs:
                self.stdout.write(f"  [bev] id={b.id} {b.name!r}: {b.image_url}")
            for c in cln_qs:
                self.stdout.write(f"  [cln] id={c.id} {c.name!r}: {c.image_url}")
            self.stdout.write(self.style.WARNING("Dry run — no changes made."))
            return

        ok = skipped = 0

        for b in bev_qs:
            local_url = _cache_logo(b.pk, b.image_url, "bev")
            if local_url:
                Beverage.objects.filter(pk=b.pk).update(image_url=local_url)
                self.stdout.write(self.style.SUCCESS(f"  ✓ bev {b.id} {b.name!r} → {local_url}"))
                ok += 1
            else:
                self.stdout.write(self.style.ERROR(f"  ✗ bev {b.id} {b.name!r} — download failed, kept original"))
                skipped += 1

        for c in cln_qs:
            local_url = _cache_logo(c.pk, c.image_url, "cln")
            if local_url:
                Cleaner.objects.filter(pk=c.pk).update(image_url=local_url)
                self.stdout.write(self.style.SUCCESS(f"  ✓ cln {c.id} {c.name!r} → {local_url}"))
                ok += 1
            else:
                self.stdout.write(self.style.ERROR(f"  ✗ cln {c.id} {c.name!r} — download failed, kept original"))
                skipped += 1

        self.stdout.write(f"\nDone. {ok} cached, {skipped} failed.")
