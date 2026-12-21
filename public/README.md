# Сайт ГС «ЦСІ»

Структура: `public/` – сам сайт (його публікує Cloudflare), `supabase/schema.sql` – таблиця заявок, `wrangler.jsonc` – налаштування Cloudflare.

## 1. Підготовка
- Логотипи вже в `public/assets/` (витягнуті з брендбуку): повні та скорочені, чорні й білі, укр. та англ. Шапка використовує `logo-full-black.png`, підвал – `logo-full-white.png`, значок вкладки – `favicon.png`.
- Supabase: створіть окремий проєкт Спілки, виконайте `supabase/schema.sql` (SQL Editor). У `public/config.js` вставте Project URL і публічний anon-ключ. Ключ `service_role` ніколи не вставляйте.

## 2. GitHub
Створіть репозиторій і завантажте в нього весь вміст цієї папки (`public`, `supabase`, `wrangler.jsonc`, `README.md`).

## 3. Cloudflare
Dashboard → Workers & Pages → Create → підключіть GitHub-репозиторій.
- Варіант Pages: Framework preset – None, Build command – порожньо, Build output directory – `public`.
- Варіант Workers (як на ridni.dp.ua): Cloudflare візьме `wrangler.jsonc`, збірка не потрібна; Deploy command – `npx wrangler deploy`.
Кожен коміт у `main` публікується автоматично.

## 4. Домен
- Домен уже куплений. Якщо його DNS на Cloudflare (домен доданий у Cloudflare як Zone), відкрийте проєкт → Custom domains → Add і вкажіть домен. Записи Cloudflare створить сам.
- Якщо DNS ще в реєстратора: додайте домен у Cloudflare (Add a site) і замініть у реєстратора NS-сервери на ті, що покаже Cloudflare. Далі кроки як вище.
- У розділі SSL/TLS режим Full (strict); увімкніть Always Use HTTPS.

## 5. Заявки
Supabase → Table Editor → `requests`. Анонімний відвідувач може лише додавати рядки, читати їх не може.

## 6. Новини та кейси
Записи додаються у `public/assets/data.js` (масиви `CSI_NEWS` і `CSI_CASES`): скопіюйте рядок-зразок, зніміть коментар, заповніть дату, заголовок, текст. Фото кладіть у `public/assets/news/` і вказуйте шлях у полі `img`. Новини автоматично з’являються на головній (до 8 останніх) і в `news.html` (архів), кейси – на сторінці «Проєкти та кейси».

## 7. Панель для членів Спілки (panel.html)
1. Supabase → SQL Editor: виконайте `supabase/schema.sql` (якщо ще не виконували), потім `supabase/panel.sql`.
2. Першого адміністратора внесіть вручну (останній блок у `panel.sql`, розкоментувати й підставити e-mail Голови). Усіх інших додає Голова у вкладці «Учасники та доступи».
3. Authentication → Providers: увімкніть Email. Authentication → Email Templates → «Magic Link»: додайте в текст листа рядок `Ваш код для входу: {{ .Token }}`.
4. Authentication → URL Configuration: Site URL = адреса сайту.
5. Authentication → SMTP: підключіть власний поштовий сервер. Вбудована розсилка Supabase має дуже малий ліміт листів на годину, для живого використання її замало.
6. У `public/config.js` вкажіть Project URL і anon-ключ (service_role не вставляти).
Права: «Редагування сайту», «Новини та кейси», «Матеріали й шаблони», «Учасники та доступи», «Приймання заяв». Їх Голова задає для кожного e-mail окремо. Редагування сайту: вкладка «Сайт» → «Відкрити сайт для редагування» (або `?edit=1` до адреси будь-якої сторінки).
