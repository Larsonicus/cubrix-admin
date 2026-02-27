# Admin Panel — Vue 3 + shadcn-vue

Полноценная администраторская панель с JWT-авторизацией и CRUD для товаров.

## Быстрый старт

```bash
npm install
npm run dev
# → http://localhost:5173
```

## Данные для входа

| Поле   | Значение   |
|--------|------------|
| Логин  | `admin`    |
| Пароль | `admin123` |

## Стек

| Слой           | Технология                          |
|---------------|-------------------------------------|
| Фреймворк      | Vue 3 + Composition API             |
| Сборщик        | Vite 5                              |
| State          | Pinia                               |
| Роутинг        | Vue Router 4 + auth guard           |
| UI             | **shadcn-vue** (radix-vue + CVA)    |
| Стили          | Tailwind CSS v3                     |
| Иконки         | lucide-vue-next                     |
| Уведомления    | vue-sonner                          |
| API            | Mock (имитация задержек, JWT)       |

## shadcn-vue компоненты

Компоненты написаны в точности по паттерну `shadcn-vue`:
каждый в своей папке с `index.js` экспортом.

```
src/components/ui/
├── button/         Button.vue + index.js        (radix-vue Primitive + CVA)
├── input/          Input.vue + index.js
├── label/          Label.vue + index.js          (radix-vue Label)
├── card/           Card, CardHeader, ...         (6 файлов + index.js)
├── dialog/         DialogContent, DialogHeader,  (radix-vue Dialog primitives)
│                   DialogFooter, Title, Desc... 
├── alert-dialog/   AlertDialogContent, ...       (radix-vue AlertDialog)
├── badge/          Badge.vue + index.js          (CVA variants)
└── skeleton/       Skeleton.vue + index.js
```

## Структура проекта

```
src/
├── api/mock.js          # Mock-запросы + JWT (createJWT, parseJWT, isTokenValid)
├── assets/index.css     # Tailwind + shadcn-vue CSS переменные (dark theme)
├── components/ui/       # shadcn-vue компоненты (см. выше)
├── lib/
│   ├── utils.js         # cn() = clsx + tailwind-merge
│   └── buttonVariants.js
├── router/index.js      # Роутер, beforeEach auth guard
├── stores/
│   ├── auth.js          # JWT в localStorage, login/logout
│   └── products.js      # CRUD + loading/error states
└── views/
    ├── LoginView.vue     # Страница входа
    ├── LayoutView.vue    # Layout с sidebar
    └── ProductsView.vue  # Список + диалоги CRUD
```
