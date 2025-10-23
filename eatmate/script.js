


// ==========================================================
// 2. โค้ดรายการโปรด (Favorites Logic)
// ==========================================================

const FAVORITES_STORAGE_KEY = 'eatmateFavorites';

function getFavorites() {
    const favoritesJson = localStorage.getItem(FAVORITES_STORAGE_KEY);
    return favoritesJson ? JSON.parse(favoritesJson) : [];
}

function saveFavorites(favoritesArray) {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoritesArray));
}

function toggleFavorite(itemElement) {
    const itemName = itemElement.querySelector('h2').textContent;
    const itemImage = itemElement.querySelector('img').src;
    const itemPrice = itemElement.querySelector('h3').textContent;
    const itemDesc = itemElement.querySelector('h4').textContent;
    
    const itemId = itemName.replace(/\s/g, '').toLowerCase(); 

    let favorites = getFavorites();
    const existingIndex = favorites.findIndex(item => item.id === itemId);
    const heartButton = itemElement.querySelector('.heart-button');
    
    if (existingIndex > -1) {
        favorites.splice(existingIndex, 1);
        heartButton.classList.remove('is-favorite');
    } else {
        const newItem = {
            id: itemId,
            name: itemName,
            price: itemPrice,
            desc: itemDesc,
            img: itemImage 
        };
        favorites.push(newItem);
        heartButton.classList.add('is-favorite');
    }
    saveFavorites(favorites);
}

function loadFavoritesStatus() {
    const favorites = getFavorites();
    const menuElements = document.querySelectorAll('.mealeat-menu');

    menuElements.forEach(itemElement => {
        const itemName = itemElement.querySelector('h2').textContent;
        const itemId = itemName.replace(/\s/g, '').toLowerCase();
        const heartButton = itemElement.querySelector('.heart-button');

        const isFavorite = favorites.some(item => item.id === itemId);

        if (isFavorite) {
            heartButton.classList.add('is-favorite');
        } else {
            heartButton.classList.remove('is-favorite');
        }
    });
}

function renderFavoritesPage() {
    const listDisplay = document.getElementById('favorites-list-display');
    if (!listDisplay) return; 

    const favorites = getFavorites();
    listDisplay.innerHTML = ''; 

    if (favorites.length === 0) {
        listDisplay.innerHTML = `
            <p>คุณยังไม่ได้เพิ่มในรายการโปรด</p>
            
        `;
        return;
    }

    favorites.forEach(item => {
        const itemHtml = `
            <div class="favorite-item" data-item-id="${item.id}">
                <img src="${item.img}" alt="${item.name}">
                <div class="item-details">
                    <h2>${item.name}</h2>
                    <h3>${item.price}</h3>
                    <p>${item.desc}</p>
                </div>
                <button class="remove-button" data-item-id="${item.id}">ลบออกจากรายการโปรด</button>
            </div>
        `;
        listDisplay.insertAdjacentHTML('beforeend', itemHtml);
    });
    
    setupRemoveButtons();
}

function setupRemoveButtons() {
    const removeButtons = document.querySelectorAll('#favorites-list-display .remove-button');
    removeButtons.forEach(button => {
        button.addEventListener('click', () => {
            const itemIdToRemove = button.dataset.itemId;
            
            let favorites = getFavorites();
            const updatedFavorites = favorites.filter(item => item.id !== itemIdToRemove);
            
            saveFavorites(updatedFavorites);
            
            renderFavoritesPage(); 
        });
    });
}


// ==========================================================
// 3. การจัดการ Event Listener หลัก (รวมโค้ดเก่าและใหม่)
// ==========================================================

document.addEventListener('DOMContentLoaded', () => {
    
    // ตรวจสอบว่าหน้าปัจจุบันคือหน้า famvorite.html หรือไม่
    if (document.getElementById('favorites-list-display')) {
        renderFavoritesPage();
    } else {
        // หากเป็นหน้าหลัก (EatMate.html)
        loadFavoritesStatus(); // แสดงสถานะหัวใจเริ่มต้น
        
        // กำหนด Event Listener ให้กับปุ่มหัวใจ
        const heartButtons = document.querySelectorAll('.heart-button');
        heartButtons.forEach(button => {
            button.addEventListener('click', (event) => {
                event.stopPropagation();
                const itemElement = button.closest('.mealeat-menu');
                if (itemElement) {
                    toggleFavorite(itemElement);
                    loadFavoritesStatus(); // อัพเดทสถานะปุ่มทันทีเพื่อเปลี่ยนสี/สถานะ
                }
            });
        });

        // หากคุณมีปุ่ม "จับคู่เมนูอัตโนมัติ" ให้เพิ่ม Event Listener ที่นี่
        // const randomButton = document.querySelector('.gow');
        // if (randomButton) {
        //     randomButton.addEventListener('click', randomMenu);
        // }
    }
});
// ** 1. อ้างอิงองค์ประกอบทั้งหมด **
const searchInput = document.querySelector('.search-input');       // ช่องค้นหาหลัก (ใน conmate)
const searchInputHome = document.querySelector('.search-home');   // ช่องค้นหาที่ Navbar
const menuItems = document.getElementsByClassName('mealeat-menu'); // รายการเมนูทั้งหมด
const noResultsMessage = document.getElementById('noResults');     // ข้อความไม่พบผลลัพธ์

// ** 2. ฟังก์ชันหลักในการกรองเมนู **
function filterMenus(event) {
    let filterText;

    // ตรวจสอบว่า Event มาจากช่องค้นหาไหน และซิงค์ค่าให้ตรงกัน
    if (event && event.target === searchInput) {
        // ถ้าพิมพ์ในช่องหลัก ให้เอาค่าจากช่องหลัก
        filterText = searchInput.value;
        if (searchInputHome) {
            searchInputHome.value = filterText; // ซิงค์ไปที่ช่อง Navbar
        }
    } else if (event && event.target === searchInputHome) {
        // ถ้าพิมพ์ในช่อง Navbar ให้เอาค่าจากช่อง Navbar
        filterText = searchInputHome.value;
        if (searchInput) {
            searchInput.value = filterText; // ซิงค์ไปที่ช่องหลัก
        }
    } else {
        // กรณีเรียกใช้ฟังก์ชันโดยไม่มี Event (อาจไม่เกิดขึ้น)
        filterText = searchInput.value || searchInputHome.value || '';
    }
    
    const filter = filterText.toUpperCase();
    let resultsFound = false;

    // วนลูปและกรองเมนู (ใช้โค้ดที่คุณมีอยู่)
    for (let i = 0; i < menuItems.length; i++) {
        const item = menuItems[i];
        const h2Element = item.querySelector('h2');
        const h4Element = item.querySelector('h4');
        
        let searchableText = "";
        
        if (h2Element) {
            searchableText += h2Element.textContent;
        }
        if (h4Element) {
            searchableText += " " + h4Element.textContent;
        }
        
        const finalSearchText = searchableText.toUpperCase();
        
        if (finalSearchText.indexOf(filter) > -1) {
            item.style.display = 'block'; 
            resultsFound = true;
        } else {
            item.style.display = 'none';
        }
    }

    // จัดการข้อความไม่พบผลลัพธ์
    if (noResultsMessage) {
        if (resultsFound || filter.length === 0) {
            noResultsMessage.style.display = 'none';
        } else {
            noResultsMessage.style.display = 'block'; 
        }
    }
}

// ** 3. ผูกฟังก์ชันเข้ากับช่องค้นหาทั้งสอง **
// ใช้ 'input' event เพื่อให้ทำงานทันทีที่พิมพ์
if (searchInput) {
    searchInput.addEventListener('input', filterMenus);
}
if (searchInputHome) {
    searchInputHome.addEventListener('input', filterMenus);
}
// 1. กำหนดรายการอาหารแยกตามหมวดหมู่ (เหมือนเดิม)
const categorizedMenus = {
    "เครื่องดื่ม (Water)": [
        { name: "น้ำมะพร้าว", image: "https://via.placeholder.com/300x180?text=Coconut+Water", price: "฿ 50", details: "เครื่องดื่มเกลือแร่ธรรมชาติ ให้ความสดชื่น" },
        { name: "ชาเขียวมัทฉะลาเต้", image: "https://via.placeholder.com/300x180?text=Matcha+Latte", price: "฿ 85", details: "ชาเขียวมัทฉะเข้มข้น ผสมนมไขมันต่ำ" },
        { name: "สมูทตี้กล้วยเบอร์รี่", image: "https://via.placeholder.com/300x180?text=Banana+Berry", price: "฿ 90", details: "สมูทตี้ผลไม้ปั่นรวม ไม่มีน้ำตาลเพิ่ม" }
    ],
    "อาหารทานเล่น (Snack)": [
        { name: "ออมุกชีสข้าวโพด", image: "https://i.postimg.cc/SQLZxkK0/IMG-20251014-223904.jpg", price: "฿ 110", details: "ออมุกสอดไส้ชีสและข้าวโพด ทานเล่นไม่หนักท้อง" },
        { name: "ทูน่าสลัดโรล", image: "https://i.postimg.cc/VvX2YCVP/IMG-20251014-223114.jpg", price: "฿ 120", details: "โรลผักสด ทูน่าในน้ำแร่ แคลอรี่ต่ำ" },
        { name: "อัลมอนด์อบเกลือ", image: "https://via.placeholder.com/300x180?text=Salted+Almonds", price: "฿ 65", details: "ถั่วอัลมอนด์อบกรอบ มีไขมันดีและใยอาหารสูง" }
    ],
    "อาหารจานหลัก (Meal)": [
        { name: "CP ออมุกปลาและกุ้ง", image: "https://i.postimg.cc/RVMg3y30/IMG-20251014-223936.jpg", price: "ราคา 29 บาท", details: "<h4>พลังงาน 110 แคล<p>ไขมัน 6 ก.</p><p>น้ำตาล 3 ก.</p><p>โปรตีน 6 ก.</p></h4>" },
        { name: "ออมุกผสมผัก", image: "https://i.postimg.cc/3JKtyVyx/IMG-20251014-223928.jpg", price: "ราคา 29 บาท", details: "<h4>พลังงาน 130 แคล<p>ไขมัน 6 ก.</p><p>น้ำตาล 3 ก.</p><p>โปรตีน 6 ก.</p></h4>" },
        { name: "ออมุกชีสข้าวโพด", image: "https://i.postimg.cc/SQLZxkK0/IMG-20251014-223904.jpg", price: "฿ 85", details: "<h4><p>พลังงาน 100 แคล</p><p>ไขมัน 5 ก.</p><p>น้ำตาล 3 ก.</p><P>โปรตีน 5 ก.</P></h4>" }
        
    ]
};

// **ตัวแปรสำหรับเก็บประวัติ**
const history = [];

// 2. ฟังก์ชันสุ่มเมนู 1 รายการจาก 1 หมวดหมู่ (เหมือนเดิม)
function getRandomItem(categoryArray) {
    if (!categoryArray || categoryArray.length === 0) {
        return null;
    }
    const randomIndex = Math.floor(Math.random() * categoryArray.length);
    return categoryArray[randomIndex];
}

// **ฟังก์ชันสำหรับอัปเดตประวัติการสุ่ม**
function updateHistoryDisplay(currentRandomMenus) {
    // 1. จัดเก็บรายการที่สุ่มได้ปัจจุบันเข้าสู่ประวัติ
    const timestamp = new Date().toLocaleTimeString('th-TH', { 
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit' 
    });
    
    // สร้างข้อความประวัติ
    const historyText = currentRandomMenus.map(item => `${item.category}: ${item.menu.name} (${item.menu.price})`).join(' | ');
    
    history.unshift({ // unshift คือการเพิ่มรายการใหม่ไว้ต้นอาร์เรย์
        time: timestamp,
        text: historyText
    });

    // จำกัดจำนวนประวัติให้แสดงแค่ 5 รายการล่าสุด
    if (history.length > 5) {
        history.pop(); 
    }

    // 2. แสดงผลประวัติ
    const historyDiv = document.getElementById('history');
    historyDiv.innerHTML = ''; // ล้างประวัติเดิม
    
    if (history.length === 0) {
        historyDiv.innerHTML = '<p class="initial-message" id="history-message">ยังไม่มีประวัติการสุ่ม</p>';
    } else {
        history.forEach(entry => {
            const entryDiv = document.createElement('div');
            entryDiv.classList.add('history-entry');
            entryDiv.innerHTML = `
                <span class="history-date">เวลา: ${entry.time}</span>
                <strong>สุ่มใหม่:</strong> ${entry.text}
            `;
            historyDiv.appendChild(entryDiv);
        });
    }
}

