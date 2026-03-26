import { initializeApp } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-app.js";
import { getDatabase, ref, push, onValue, remove } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-database.js";
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyCIqjdkyGxKsIydkPIvNHtO3tJ41dlyYV0",
    authDomain: "mystore-681e4.firebaseapp.com",
    databaseURL: "https://mystore-681e4-default-rtdb.firebaseio.com",
    projectId: "mystore-681e4",
    storageBucket: "mystore-681e4.firebasestorage.app",
    messagingSenderId: "995822112820",
    appId: "1:995822112820:web:1964a8c3ac9d6018b97a61"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

// --- إعدادات الأدمن ---
const ADMIN_EMAIL = "zidatfadel871@gmail.com"; // ضَع إيميلك هنا ليتم التعرف عليك كأدمن

// --- إدارة الشاشات ---
onAuthStateChanged(auth, (user) => {
    if (user) {
        document.getElementById('login-screen').style.display = 'none';
        document.getElementById('home-screen').style.display = 'flex';
        document.getElementById('user-name').innerText = user.displayName;
        document.getElementById('user-pic').src = user.photoURL;

        // فحص هل المستخدم هو الأدمن؟
        if (user.email === ADMIN_EMAIL) {
            document.getElementById('admin-section').style.display = 'block';
            loadProducts(true); // تحميل المنتجات مع ميزة الحذف
        } else {
            document.getElementById('admin-section').style.display = 'none';
            loadProducts(false); // تحميل المنتجات كزائر فقط
        }
    } else {
        document.getElementById('login-screen').style.display = 'flex';
        document.getElementById('home-screen').style.display = 'none';
    }
});

// تسجيل دخول/خروج
document.getElementById('loginBtn').onclick = () => signInWithPopup(auth, provider);
document.getElementById('logoutBtn').onclick = () => signOut(auth);

// --- التعامل مع المنتجات ---
const productsRef = ref(db, 'products');

// إضافة منتج (للأدمن فقط)
document.getElementById('addBtn').onclick = () => {
    const name = document.getElementById('pName').value;
    const price = document.getElementById('pPrice').value;
    const image = document.getElementById('pImage').value;
    if(name && price && image) {
        push(productsRef, { name, price, image });
        alert("تمت الإضافة!");
    }
};

// عرض المنتجات وحذفها
function loadProducts(isAdmin) {
    onValue(productsRef, (snapshot) => {
        const list = document.getElementById('products-list');
        list.innerHTML = '';
        const data = snapshot.val();
        if (data) {
            Object.keys(data).forEach(key => {
                const item = data[key];
                const card = document.createElement('div');
                card.className = 'card';
                card.innerHTML = `
                    <img src="${item.image}">
                    <h4>${item.name}</h4>
                    <p>${item.price} ر.س</p>
                    ${isAdmin ? `<button class="delete-btn" data-id="${key}">إزالة المنتج 🗑</button>` : ''}
                `;
                list.appendChild(card);
            });

            // تفعيل أزرار الحذف للأدمن
            document.querySelectorAll('.delete-btn').forEach(btn => {
                btn.onclick = (e) => {
                    const id = e.target.getAttribute('data-id');
                    remove(ref(db, `products/${id}`));
                };
            });
        }
    });
}