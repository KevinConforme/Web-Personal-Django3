"""WebPersonal URL Configuration

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/3.0/topics/http/urls7
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path
from core import views as core_views
from portfolio import views as port_views
from django.conf import settings

urlpatterns = [
    path('', core_views.home, name="home"),
    path('acerca/', core_views.about, name="about"),
    path('portafolio/', port_views.portfolio, name="portfolio"),
    path('contacto/', core_views.contact, name="contact"),
    path('juego/', core_views.juego, name="juego"),
    path('broma/', core_views.broma, name="broma"),
    path('pregunta/', core_views.pregunta, name="pregunta"),
    path('tres_en_raya/', core_views.tres_en_raya, name="tres_en_raya"),
    path('buscaminas/', core_views.buscaminas, name="buscaminas"),
    path('ppt/', core_views.ppt, name="ppt"),
    path('admin/', admin.site.urls),
]

if settings.DEBUG:
    from django.conf.urls.static import static
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
