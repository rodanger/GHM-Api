from django.contrib import admin
from django.urls import path, re_path, include
from django.views.generic import TemplateView
from django.conf import settings
from django.conf.urls.static import static
from rest_framework.authtoken import views as drf_views

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('app.urls')),
    path('api-token-auth/', drf_views.obtain_auth_token),
    re_path(r'^(?!api|admin|static|media).*$', TemplateView.as_view(template_name='index.html'), name='frontend'),
] + static(settings.STATIC_URL, document_root=settings.STATIC_ROOT) \
  + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

# static() solo sirve media con DEBUG; en producción (Vercel) los logos de media/
# van incluidos en el despliegue y se sirven directamente.
if not settings.DEBUG:
    from django.views.static import serve
    urlpatterns.insert(0, re_path(r'^media/(?P<path>.*)$', serve, {'document_root': settings.MEDIA_ROOT}))
