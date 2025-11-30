"""
Django settings for energy_system project.
运动能量代谢动态模拟实验系统
"""

from pathlib import Path
from datetime import timedelta

# Build paths inside the project like this: BASE_DIR / 'subdir'.
BASE_DIR = Path(__file__).resolve().parent.parent


# SECURITY WARNING: keep the secret key used in production secret!
SECRET_KEY = 'django-insecure-energy-metabolism-simulation-system-2024'

# SECURITY WARNING: don't run with debug turned on in production!
DEBUG = True

ALLOWED_HOSTS = ['*']


# Application definition

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'rest_framework',
    'rest_framework_simplejwt',
    'corsheaders',
    'core',  # 核心应用
]

MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'energy_system.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'energy_system.wsgi.application'


# Database
# SQLite配置 - 关键：添加timeout防止并发锁错误
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
        'OPTIONS': {
            'timeout': 20,  # 等待20秒而不是立即报错（多线程写入保命符）
        }
    }
}


# Password validation
AUTH_PASSWORD_VALIDATORS = [
    {
        'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator',
    },
]


# Internationalization
LANGUAGE_CODE = 'zh-hans'
TIME_ZONE = 'Asia/Shanghai'
USE_I18N = True
USE_TZ = True


# Static files (CSS, JavaScript, Images)
STATIC_URL = 'static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'

# Default primary key field type
DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

# 自定义用户模型
AUTH_USER_MODEL = 'core.User'

# REST Framework配置
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': (
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ),
    'DEFAULT_PERMISSION_CLASSES': (
        'rest_framework.permissions.IsAuthenticated',
    ),
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 50,
}

# JWT配置
SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(hours=24),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=7),
    'ROTATE_REFRESH_TOKENS': False,
    'BLACKLIST_AFTER_ROTATION': True,
    'ALGORITHM': 'HS256',
    'SIGNING_KEY': SECRET_KEY,
    'AUTH_HEADER_TYPES': ('Bearer',),
}

# CORS配置（前后端分离）
CORS_ALLOW_ALL_ORIGINS = True
CORS_ALLOW_CREDENTIALS = True

# 系统默认参数配置
SYSTEM_DEFAULTS = {
    # 运动员默认参数
    'ATHLETE_PARAMS': {
        'VO2max': 65.0,  # ml/kg/min
        'vVO2max': 5.5,  # m/s
        'PCr_pool': 20.0,  # mmol/kg
        'Lac_thresh': 4.0,  # mmol/L
        'Lac_tol': 15.0,  # mmol/L
    },
    # 参数范围
    'PARAM_RANGES': {
        'VO2max': (40.0, 80.0),
        'vVO2max': (4.0, 7.0),
        'PCr_pool': (15.0, 25.0),
        'Lac_thresh': (3.0, 6.0),
        'Lac_tol': (12.0, 18.0),
    },
    # 采样率配置
    'SAMPLING_RATES': {
        'sprint': 0.1,  # 短跑（≤60s）：0.1s
        'middle': 1.0,  # 中长跑（60-120s）：1s
        'long': 10.0,  # 马拉松/长训练（>120s）：10s
    },
    # Jack Daniels训练强度映射
    'TRAINING_INTENSITY': {
        'E': {'min': 59, 'max': 74, 'default': 69},  # %VO2max
        'M': {'min': 75, 'max': 84, 'default': 79},
        'T': {'min': 83, 'max': 88, 'default': 86},
        'I': {'min': 95, 'max': 100, 'default': 95},
        'R': {'min': 105, 'max': 120, 'default': 110},
    },
    # 比赛成绩标准（二级/一级平均）
    'RACE_STANDARDS': {
        '100m': {'distance': 100, 'time_avg': 11.34},      # (11.74+10.93)/2 = 11.335
        '200m': {'distance': 200, 'time_avg': 23.27},      # (24.00+22.54)/2 = 23.27
        '400m': {'distance': 400, 'time_avg': 52.02},      # (53.14+50.89)/2 = 52.015
        '800m': {'distance': 800, 'time_avg': 121.5},      # (124+119)/2 = 121.5
        '1500m': {'distance': 1500, 'time_avg': 250.0},    # (255+245)/2 = 250
        'marathon': {'distance': 42195, 'time_avg': 9000}, # 2:30:00 (更合理的平均水平)
    },
}