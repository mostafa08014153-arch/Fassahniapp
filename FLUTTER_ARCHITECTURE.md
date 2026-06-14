# 🚀 Fassahni (فسّحني) - Flutter App Architecture & Folders
### Production-Grade Clean Architecture & Firebase Integration (Bilingual: Arabic & English)

Welcome to the **Fassahni (فسّحني)** mobile application architecture blueprints! This detailed guide outlines the structural design, directory paths, state-management standards, and Firebase backend synchronization flow designed for a highly-performant, beautiful iOS and Android application with dynamic localization (English and Arabic) and a modern glassmorphism UI.

---

## 🗺️ Table Of Contents / جدول المحتويات
1. [Core Architectural Vision / الرؤية البرمجية الأساسية](#1-core-architectural-vision--الرؤية-البرمجية-الأساسية)
2. [Folder Structure / هيكلة الملفات والمجلدات](#2-folder-structure--هيكلة-الملفات-والمجلدات)
3. [State Management & Data Flow / إدارة الحالة وتدفق البيانات](#3-state-management--data-flow--إدارة-الحالة-وتدفق-البيانات)
4. [Bilingual Solution / نظام ثنائية اللغة](#4-bilingual-solution--نظام-ثنائية-اللغة)
5. [Firebase Integration Blueprint / دمج وتكامل الفايربيس](#5-firebase-integration-blueprint--دمج-وتكامل-الفايربيس)
6. [Pubspec Dependencies / حزم ومكتبات المشروع](#6-pubspec-dependencies--حزم-ومكتبات-المشروع)

---

## 1. Core Architectural Vision / الرؤية البرمجية الأساسية

The mobile codebase follows **Clean Architecture** combined with **Feature-First modularization**. This isolates business logic from UI frameworks and outer services (like Firebase or Gemini API), ensuring testability, maintainability, and clean parallel developer workflows.

### 🌟 Key Pillars / ركائز التصميم البرمجي:
*   **Domain-Driven Isolation**: Core entities and business rules (Use cases) do not import any Flutter UI library or third-party packages.
*   **BLoC / Cubit Pattern**: Used for state management to maintain reactive, predictable rendering with clear states (Initial, Loading, Success, Error).
*   **Bilingual Adaptability (RTL & LTR)**: Native support for Directional shifts using standard Flutter constructs (`intl` & `flutter_localizations`), ensuring automatic layout mirroring when toggling between Arabic and English.
*   **Frosted Glassmorphic Design System**: Custom theme presets matching the web showcase's luxury glass styling using `BackdropFilter` and premium linear gradients.

---

## 2. Folder Structure / هيكلة الملفات والمجلدات

The project directory structure is partitioned into `core` elements (shared features, helper functions, general themes) and individual modularized `features`.

```text
lib/
├── main.dart                      # App entry point, Firebase configuration initialization
├── firebase_options.dart         # Auto-generated Firebase multiplatform options
│
├── app/                           # Global Application setup
│   ├── config/
│   │   ├── routes.dart            # Navigation using GoRouter (declarative routes)
│   │   └── theme.dart             # Glassmorphism dark/light visual definitions
│   └── injector.dart              # Dependency Injection container using GetIt
│
├── core/                          # Shared system files (independent of specific features)
│   ├── constants/
│   │   ├── api_constants.dart     # URLs, Endpoint values, external API anchors
│   │   ├── color_constants.dart   # Hex colors matching the premium slate and rose branding
│   │   └── string_constants.dart  # Static fallback assets and resource anchors
│   ├── errors/
│   │   ├── failures.dart          # Exception schemas converted into User-facing errors
│   │   └── exceptions.dart        # Database/Auth exceptions thrown from sources
│   ├── network/
│   │   └── network_info.dart      # Connectivity checker (Internet connection safety)
│   ├── usecases/
│   │   └── usecase.dart           # Parameterized baseline interfaces for business routines
│   └── utils/
│       ├── helpers.dart           # Image compressors, text formatters, math calculators
│       └── validators.dart        # Form input checkers (Email, Password validation)
│
└── features/                      # Modular Business domains (Highly scalable)
    │
    ├── auth/                      # 🔐 Authentication and User Profiles
    │   ├── data/
    │   │   ├── datasources/
    │   │   │   ├── auth_local_data.dart     # Keystore cache for tokens (SecureStorage)
    │   │   │   └── auth_remote_data.dart    # Firebase Authentication interface wrapper
    │   │   ├── models/
    │   │   │   └── user_model.dart          # Local class serializing Firebase auth payloads
    │   │   └── repositories/
    │   │       └── auth_repository_impl.dart# Repository implementation (Firebase logic)
    │   ├── domain/
    │   │   ├── entities/
    │   │   │   └── user_entity.dart         # Pure model agnostic to external layers
    │   │   ├── repositories/
    │   │   │   └── auth_repository.dart     # Abstract interface definition
    │   │   └── usecases/
    │   │       ├── login_usecase.dart
    │   │       ├── register_usecase.dart
    │   │       └── logout_usecase.dart
    │   └── presentation/
    │       ├── bloc/
    │       │   ├── auth_bloc.dart           # Logical event processor for Auth triggers
    │       │   ├── auth_event.dart
    │       │   └── auth_state.dart
    │       ├── pages/
    │       │   ├── login_page.dart          # Premium login page with RTL/LTR responsiveness
    │       │   └── register_page.dart
    │       └── widgets/
    │           └── frosted_auth_card.dart
    │
    ├── places/                    # 🗺️ Spot Catalog & Area Filtering
    │   ├── data/
    │   │   ├── datasources/
    │   │   │   └── places_remote_source.dart# Cloud Firestore collections fetcher
    │   │   ├── models/
    │   │   │   └── place_model.dart         # Maps field strings into coordinates & types
    │   │   └── repositories/
    │   │       └── places_repository_impl.dart
    │   ├── domain/
    │   │   ├── entities/
    │   │   │   └── place_entity.dart        # Unified metadata structure
    │   │   ├── repositories/
    │   │   │   └── places_repository.dart
    │   │   └── usecases/
    │   │       ├── get_places_list.dart     # Standard stream of catalog places
    │   │       └── add_place_moderated.dart # Submits a user place suggestion for admin verification
    │   └── presentation/
    │       ├── bloc/
    │       │   ├── places_bloc.dart         # Handles list scroll and multi-filter criteria
    │       │   ├── places_event.dart
    │       │   └── places_state.dart
    │       ├── pages/
    │       │   ├── discover_page.dart       # Bento UI grid display of Egyptian hotspots
    │       │   └── place_details_page.dart  # Expanded page showcasing hours, map link, reviews
    │       └── widgets/
    │           ├── bento_spot_card.dart     # Glassmorphic card styling
    │           └── filter_bottom_sheet.dart # Slide-up filter control drawer
    │
    ├── planner/                   # 🧠 AI "Vibe" Outing Planner (Gemini Core)
    │   ├── data/
    │   │   ├── datasources/
    │   │   │   └── gemini_ai_source.dart    # Calls server-side proxy endpoint bypassing client keys
    │   │   └── repositories/
    │   │       └── planner_repository_impl.dart
    │   ├── domain/
    │   │   ├── repositories/
    │   │   │   └── planner_repository.dart
    │   │   └── usecases/
    │   │       └── generate_outing_plan.dart# Standardizes budget + style query logic
    │   └── presentation/
    │       ├── bloc/
    │       │   ├── planner_bloc.dart        # Handles input validation and stream response
    │       │   ├── planner_event.dart
    │       │   └── planner_state.dart
    │       ├── pages/
    │       │   └── multi_step_planner.dart  # Interactive wizard screen matching game feeling
    │       └── widgets/
    │           └── rotating_loading_compass.dart
    │
    └── reviews/                   # ✍️ Social Feedback & Admin Moderation
        ├── data/
        │   ├── datasources/
        │   │   └── review_remote_source.dart# Firestore records manipulation
        │   └── repositories/
        │       └── review_repository_impl.dart
        ├── domain/
        │   ├── repositories/
        │   │   └── review_repository.dart
        │   └── usecases/
        │       ├── post_review_usecase.dart
        │       └── get_reviews_for_place.dart
        └── presentation/
            ├── bloc/
            │   ├── reviews_bloc.dart
            │   └── reviews_state.dart
            └── widgets/
                ├── review_item_tile.dart
                └── star_rating_selector.dart
```

---

## 3. State Management & Data Flow / إدارة الحالة وتدفق البيانات

The data flow cycle strictly travels in a **unidirectional loop** honoring Onion-Layer principles:

```text
               +----------------------------------------+
               |          Presentation (UI)             |
               | [Listens to BLoC States / Triggers UI] |
               +-------------------+--------------------+
                                   |
                             Fires | Events
                                   v
               +-------------------+--------------------+
               |           BLoC Controllers             |
               |   [Manages User-Interaction Business]  |
               +-------------------+--------------------+
                                   |
                  Calls Use Case   | Executions
                                   v
               +-------------------+--------------------+
               |          Domain Use Cases              |
               |      [Pure Agnostic Business Logic]    |
               +-------------------+--------------------+
                                   |
              Requests Data From   | Interfaces
                                   v
               +-------------------+--------------------+
               |         Data Layer Repositories        |
               |  [Dispatches remote/local fetchers]    |
               +-------------------+--------------------+
                                   |
                         Retrieves | Raw Entities / Decodes API
                                   v
               +-------------------+--------------------+
               |      Data Sources (Firebase/Local)     |
               +----------------------------------------+
```

---

## 4. Bilingual Solution / نظام ثنائية اللغة

To support fluid RTL (Arabic) & LTR (English) transition seamlessly:
1.  **JSON translations localizations** are stored inside assets folders:
    *   `assets/translations/ar_EG.json`
    *   `assets/translations/en_US.json`
2.  Use Flutter's **`easy_localization`** (or code generation with `easy_localization_generator`) to generate typed keys:

### 🛠️ Locale Setup Example (`main.dart`):
```dart
import 'package:flutter/material.dart';
import 'package:easy_localization/easy_localization';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await EasyLocalization.ensureInitialized();
  
  runApp(
    EasyLocalization(
      supportedLocales: const [Locale('en', 'US'), Locale('ar', 'EG')],
      path: 'assets/translations',
      fallbackLocale: const Locale('en', 'US'),
      startLocale: const Locale('ar', 'EG'), // Default local startup in Cairo
      child: const FassahniApp(),
    ),
  );
}

class FassahniApp extends StatelessWidget {
  const FassahniApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      localizationsDelegates: context.localizationDelegates,
      supportedLocales: context.supportedLocales,
      locale: context.locale, // Automatically mirrors RTL state based on locale
      debugShowCheckedModeBanner: false,
      theme: buildFassahniDarkTheme(),
      home: const MainLayoutScreen(),
    );
  }
}
```

---

## 5. Firebase Integration Blueprint / دمج وتكامل الفايربيس

The system utilizes Firebase Services as an optimal Cloud environment:

### 🔥 Firestore Schema Organization:
*   **`users` Collection**:
    ```json
    {
      "uid": "String (Auth generated)",
      "displayName": "String",
      "email": "String",
      "isAdmin": "Boolean (Defaults to false)",
      "favoritePlaces": "Array<String> (IDs of spots)",
      "createdAt": "Timestamp"
    }
    ```
*   **`places` Collection**:
    ```json
    {
      "id": "String",
      "name_ar": "String (e.g. قهوة الفيشاوي)",
      "name_en": "String (e.g. El Fishawy Cafe)",
      "area": "String (e.g. el_hussain)",
      "type": "String (e.g. cafe / activity)",
      "budget": "Number (1 for low, 2 for mid, 3 for high)",
      "lat": "Double",
      "lng": "Double",
      "openingHours": "String (bilingual mappings)",
      "contact": "String",
      "isApproved": "Boolean (Needs True for community listings to go live)"
    }
    ```
*   **`reviews` Sub-collection or Root collection with references**:
    ```json
    {
      "id": "String",
      "placeId": "String",
      "authorName": "String",
      "rating": "Double",
      "comment": "String",
      "timestamp": "Timestamp"
    }
    ```

---

## 6. Pubspec Dependencies / حزم ومكتبات المشروع

Configure the `pubspec.yaml` with stable modern packages optimizing performance:

```yaml
name: fassahni_app
description: "Fassahni (فسّحني) - Realtime Egyptian Outing Guide & AI Social Planner"
publish_to: 'none'
version: 1.0.0+1

environment:
  sdk: '>=3.0.0 <4.0.0'

dependencies:
  flutter:
    sdk: flutter

  # Architectural & Dependency Injection
  get_it: ^7.6.0
  equatable: ^2.0.5

  # State Management
  flutter_bloc: ^8.1.3

  # Routing / Navigation
  go_router: ^12.1.1

  # Backend integration (Firebase & Cloud)
  firebase_core: ^2.24.2
  firebase_auth: ^4.15.3
  cloud_firestore: ^4.13.0

  # Network requests & Utilities
  dio: ^5.4.0
  internet_connection_checker: ^1.0.0+1
  google_maps_flutter: ^2.5.3

  # Translation and Localization
  easy_localization: ^3.0.3

  # UX Aesthetics & Visual Animations
  google_fonts: ^6.1.0
  glassmorphism: ^3.0.0
  flutter_animate: ^4.5.0
  lucide_icons: ^0.292.0 # Standard icons matching high contrast design

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^2.0.3
  easy_localization_generator: ^3.0.0

flutter:
  uses-material-design: true
  assets:
    - assets/translations/
    - assets/images/
```

---

### 🎨 Visual Theme System & RTL Adaptability Guideline:
*   Always use `SizedBox.shrink()` on loading.
*   Use `Directionality.of(context)` checks to toggle alignments dynamically if custom custom layouts depend on physical direction rather than mirroring.
*   Always use standard localized translation fields internally (`tr('discover_title')`) to keep code scalable!

---
*Created meticulously to fit the Fassahni platform architecture requirements. Best of luck in mobile startup creation!*
*تم تصميم البنية البرمجية بدقة وجودة عالية لتفي باحتياجات تطبيق فسّحني الرائع. بالتوفيق في تشغيل مشروعك المتكامل!*
