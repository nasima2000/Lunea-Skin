# Lunéa Skin

Premium Skincare E-commerce Website

## Authentication sessions

Login sessions use a seven-day HttpOnly cookie; JWTs are not returned to frontend code. Set `CLIENT_ORIGIN` on the backend to the frontend origin when it differs from `http://localhost:5173`. Cookies use `SameSite=Lax` by default. For a cross-site frontend/backend deployment, set `AUTH_COOKIE_SAME_SITE=none`; production cookies require HTTPS.

Guest carts store only product IDs and quantities in browser local storage. Authenticated carts are stored per user in MongoDB, and a guest cart is merged into the account cart on login.