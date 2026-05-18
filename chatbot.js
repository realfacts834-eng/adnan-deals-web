// ============================================
// ADNAN DEALS - ULTIMATE SMART CHATBOT
// Version: 18.0.0 (FINAL - COD + EasyPaisa ONLY)
// Features: Smart Intent Detection, Friendly Responses
// Payment Methods: COD & EasyPaisa Only
// ============================================

(function() {
    'use strict';
    
    let isTyping = false;
    let userName = '';
    let conversationHistory = [];
    
    const WHATSAPP_NUMBER = "923324046775";
    const WHATSAPP_DISPLAY = "0332 4046775";
    const EASYPAISA_NUMBER = "0334 8006033";
    const EASYPAISA_NAME = "Naveed Ullah";
    
    // ==================== SMART INTENT DETECTION ====================
    function detectIntent(message) {
        const msg = message.toLowerCase().trim();
        
        // Greetings
        if (msg.match(/(salam|السلام|hello|hi|hey|good morning|good evening|namaste|ہیلو|نمستے)/)) {
            return "greeting";
        }
        
        // How are you
        if (msg.match(/(how are you|kese ho|kaise ho|kya haal|کیسے ہو|کیا حال|what's up)/)) {
            return "how_are_you";
        }
        
        // Thanks
        if (msg.match(/(thank|shukriya|jazakallah|thanks|شکریہ|جزاک اللہ)/)) {
            return "thanks";
        }
        
        // Goodbye
        if (msg.match(/(bye|goodbye|allah hafiz|khuda hafiz|اللہ حافظ|خدا حافظ)/)) {
            return "goodbye";
        }
        
        // Delivery
        if (msg.match(/(delivery|ڈیلیوری|shipping|parcel|saman kab|order kab|product kab|کب آئے گا|کتنے دن|کب ملے گا|ڈیلیوری کا وقت|delivery time)/)) {
            if (msg.match(/(time|kab|din|کب|دن|وقت)/)) {
                return "delivery_time";
            }
            if (msg.match(/(charge|free|price|cost|مفت|چارجز|قیمت)/)) {
                return "delivery_charge";
            }
            if (msg.match(/(kahan|city|shehar|شہر|کہاں|location|address)/)) {
                return "delivery_location";
            }
            return "delivery";
        }
        
        // Payment
        if (msg.match(/(payment|pay|paisa|paise|pese|rupe|rupay|پیمنٹ|پیسے|رقم|price|cost|قیمت|کتنے کا|kitne ka)/)) {
            if (msg.match(/(cod|cash on delivery|کیش آن ڈیلیوری|cash)/)) {
                return "payment_cod";
            }
            if (msg.match(/(easypaisa|easy paisa|easy pessa|ایزی پیسہ)/)) {
                return "payment_easypaisa";
            }
            return "payment";
        }
        
        // Order
        if (msg.match(/(order|آرڈر)/)) {
            if (msg.match(/(how|kaise|کیسے|kese|طریقہ|method)/)) {
                return "order_how";
            }
            if (msg.match(/(track|ٹریک|status|سٹیٹس|check|چیک|kahan hai|کہاں ہے)/)) {
                return "order_track";
            }
            if (msg.match(/(cancel|منسوخ|wapas|واپس|return|ریفنڈ)/)) {
                return "order_cancel";
            }
            return "order";
        }
        
        // Return/Refund/Exchange
        if (msg.match(/(return|واپسی|refund|ریفنڈ|exchange|ایکسچینج|badlo|بدلو|wapas karna|واپس کرنا)/)) {
            if (msg.match(/(policy|پالیسی|rules|conditions|شرائط)/)) {
                return "return_policy";
            }
            if (msg.match(/(damage|damaged|خراب|wrong|غلط|defective)/)) {
                return "return_damage";
            }
            return "return";
        }
        
        // Products & Categories
        if (msg.match(/(product|پروڈکٹ|item|cheez|samman|category|کیٹیگری)/)) {
            if (msg.match(/(category|کیٹیگری|types|qisme|اقسام|kya kya hai|کیا کیا ہے)/)) {
                return "categories";
            }
            if (msg.match(/(new|نئی|latest|نیا|just arrived)/)) {
                return "new_products";
            }
            if (msg.match(/(best|seller|top|popular|مشہور|best selling|ٹاپ)/)) {
                return "best_sellers";
            }
            return "products";
        }
        
        // Offers & Discounts
        if (msg.match(/(offer|discount|آفر|ڈسکاؤنٹ|sale|سیل|cheap|sasta|سستا|deal|ڈیل)/)) {
            if (msg.match(/(sale|سیل|mega|big|بڑی|special)/)) {
                return "sale";
            }
            if (msg.match(/(coupon|code|کوپن|promo)/)) {
                return "coupon";
            }
            return "offers";
        }
        
        // Contact & Support
        if (msg.match(/(contact|رابطہ|support|سپورٹ|help|مدد|whatsapp|واٹس ایپ|phone|فون|email|ای میل)/)) {
            if (msg.match(/(number|نمبر|whatsapp|واٹس ایپ|phone|فون)/)) {
                return "contact_number";
            }
            if (msg.match(/(email|ای میل|mail)/)) {
                return "contact_email";
            }
            return "contact";
        }
        
        // Trust & Quality
        if (msg.match(/(original|genuine|asli|اصلی|trust|بھروسہ|quality|کوالٹی|fake|نقلی|copy|local)/)) {
            return "trust";
        }
        
        // Warranty
        if (msg.match(/(warranty|وارنٹی|guarantee|گارنٹی)/)) {
            return "warranty";
        }
        
        // Stock/Store
        if (msg.match(/(stock|store|dokan|دکان|shop|available|دستیاب|out of stock|ختم)/)) {
            if (msg.match(/(out|ختم|not available|نہیں ہے)/)) {
                return "out_of_stock";
            }
            return "stock";
        }
        
        // Human Support
        if (msg.match(/(human|bande se baat|آدمی سے بات|admin|owner|maalik|owner se baat|call me|کال کرو|talk to human)/)) {
            return "human_support";
        }
        
        // Name capture
        if (msg.match(/(mera naam|my name is|mai hun|میں ہوں|میرا نام)/) && !userName) {
            return "capture_name";
        }
        
        // Jokes
        if (msg.match(/(joke|laugh|hasna|mazak|لطیفہ|ہنسنا|مذاق)/)) {
            return "joke";
        }
        
        // Emotions
        if (msg.match(/(sad|udaas|اداس|depressed|bore|بور|thak|تھک)/)) {
            return "sad";
        }
        if (msg.match(/(happy|khush|خوش|excited|great|good)/)) {
            return "happy";
        }
        
        return "unknown";
    }
    
    // ==================== FRIENDLY RESPONSES ====================
    function getResponse(message) {
        const intent = detectIntent(message);
        
        if (intent === "greeting") {
            if (userName) {
                return `وعلیکم السلام ${userName}! 😊 پھر سے خوش آمدید! میں آپ کی کیا مدد کر سکتا ہوں؟\n\n📦 ڈیلیوری\n💳 پیمنٹ\n🛍️ پروڈکٹس\n🔄 واپسی\n📞 رابطہ`;
            }
            return "وعلیکم السلام! 😍 خوش آمدید! میں Adnan Deals کا اسسٹنٹ ہوں۔\n\nآپ کا نام کیا ہے؟ یا براہ راست کوئی سوال پوچھیں!";
        }
        
        if (intent === "how_are_you") {
            return "میں ٹھیک ہوں، اللہ کا شکر ہے! 😊 آپ سنائیں، میں آپ کی مدد کر سکتا ہوں۔ Adnan Deals کے بارے میں کوئی سوال پوچھیں!";
        }
        
        if (intent === "thanks") {
            return "شکریہ آپ کا! 😊 اللہ آپ کو خوش رکھے۔\n\nکیا میں آپ کی کسی اور چیز میں مدد کر سکتا ہوں؟";
        }
        
        if (intent === "goodbye") {
            return `اللہ حافظ ${userName ? userName : ''}! 😊 اللہ آپ کو سلامت رکھے۔\n\nAdnan Deals پر دوبارہ ضرور تشریف لائیں!\n\nکسی بھی وقت ہم سے رابطہ کریں: ${WHATSAPP_DISPLAY}`;
        }
        
        // Delivery responses
        if (intent === "delivery_time") {
            return "📦 **ڈیلیوری کا وقت:**\n\n✅ 2-4 کاروباری دن\n✅ پورے پاکستان میں مفت\n✅ تمام بڑے شہروں میں ڈیلیوری\n\nکوئی اور سوال؟";
        }
        if (intent === "delivery_charge") {
            return "🚚 **مفت ڈیلیوری!**\n\nآپ کو کوئی اضافی چارجز نہیں دینا ہوں گے۔ جو قیمت پروڈکٹ کی لکھی ہے، بس وہی ادا کرنی ہے۔";
        }
        if (intent === "delivery_location") {
            return "📍 **ڈیلیوری ایریا:**\n\nہم کراچی، لاہور، اسلام آباد، راولپنڈی، فیصل آباد، ملتان، پشاور، کوئٹہ اور تمام بڑے شہروں میں ڈیلیوری کرتے ہیں۔";
        }
        if (intent === "delivery") {
            return "📦 **مفت ڈیلیوری!** آپ کا آرڈر 2-4 کاروباری دنوں میں پہنچ جائے گا۔ پورے پاکستان میں ڈیلیوری ہے۔";
        }
        
        // Payment responses
        if (intent === "payment_cod") {
            return "✅ **Cash on Delivery (COD)**\n\nآرڈر گھر پہنچنے پر پیسے دیں۔ پہلے سے کچھ نہیں دینا! بالکل محفوظ اور آسان۔";
        }
        if (intent === "payment_easypaisa") {
            return `📱 **EasyPaisa Details:**\n\n📞 نمبر: ${EASYPAISA_NUMBER}\n👤 نام: ${EASYPAISA_NAME}\n\nادائیگی کے بعد ٹرانزیکشن ID ہمیں واٹس ایپ کریں۔`;
        }
        if (intent === "payment") {
            return "💳 **پیمنٹ کے طریقے:**\n\n1️⃣ Cash on Delivery (COD) - جب آرڈر آئے تو پیسے دیں\n2️⃣ EasyPaisa - " + EASYPAISA_NUMBER + "\n\nآپ کون سا طریقہ استعمال کرنا چاہیں گے؟";
        }
        
        // Order responses
        if (intent === "order_how") {
            return "🛒 **آرڈر کرنے کا طریقہ:**\n\n1️⃣ پروڈکٹ پر 'Add to Cart' کلک کریں\n2️⃣ کارٹ آئیکن پر کلک کریں\n3️⃣ نام، فون، پتہ بھریں\n4️⃣ پیمنٹ طریقہ منتخب کریں\n5️⃣ 'Place Order on WhatsApp' دبائیں\n6️⃣ میسج بھیج دیں\n\nبس! اتنا آسان ہے! 😊";
        }
        if (intent === "order_track") {
            return "🔍 **آرڈر ٹریک کرنے کے طریقے:**\n\n1️⃣ ویب سائٹ کے 'Track Order' پیج پر جائیں\n2️⃣ اپنا آرڈر ID ڈالیں (مثال: AD-12345)\n3️⃣ یا واٹس ایپ کریں: " + WHATSAPP_DISPLAY;
        }
        if (intent === "order_cancel") {
            return "❌ **آرڈر منسوخ کرنے کے لیے:**\n\nبراہ کرم ہمیں واٹس ایپ کریں: " + WHATSAPP_DISPLAY + "\n\nاپنا آرڈر ID بتائیں، ہم فوری منسوخ کر دیں گے۔";
        }
        if (intent === "order") {
            return "🛍️ آرڈر کے بارے میں بتائیں:\n\n🔹 نیا آرڈر کرنا ہے؟\n🔹 آرڈر ٹریک کرنا ہے؟\n🔹 آرڈر منسوخ کرنا ہے؟\n\nمیں آپ کی مدد کروں گا!";
        }
        
        // Return responses
        if (intent === "return_policy") {
            return "🔄 **واپسی کی پالیسی:**\n\n✅ 7 دن کی واپسی\n✅ خراب، غلط یا پسند نہ آنے پر\n✅ مصنوعات اصلی حالت میں ہونی چاہیے\n\nمزید معلومات کے لیے واٹس ایپ کریں۔";
        }
        if (intent === "return_damage") {
            return "😟 **ہمیں افسوس ہے!**\n\nفوری طور پر واٹس ایپ پر تصاویر بھیجیں: " + WHATSAPP_DISPLAY + "\n\nہم آپ کی پروڈکٹ فوری تبدیل کر دیں گے یا رقم واپس کر دیں گے۔";
        }
        if (intent === "return") {
            return "🔄 **واپسی (Return) کی معلومات:**\n\n✅ 7 دن کی واپسی پالیسی\n✅ ایکسچینج بھی ممکن ہے\n✅ خراب یا غلط پروڈکٹ پر مفت واپسی\n\nمزید جاننے کے لیے بتائیں!";
        }
        
        // Product responses
        if (intent === "categories") {
            return "🛍️ **ہماری کیٹیگریز:**\n\n• Kitchen & Dining 🍳\n• Kids & Toys 🧸\n• Home & Lifestyle 🏠\n• Gadgets & Electronics 📱\n• Health & Beauty 💄\n• Mobile Accessories 📱\n• Fashion & Apparel 👕\n• Hot Selling 🔥\n\nآپ کونسی میں دلچسپی رکھتے ہیں؟";
        }
        if (intent === "new_products") {
            return "🆕 **نئی پروڈکٹس:**\n\nنئی پروڈکٹس باقاعدہ شامل ہوتی رہتی ہیں۔ ویب سائٹ پر دیکھیں!\n\nکیا آپ کسی خاص چیز کی تلاش میں ہیں؟";
        }
        if (intent === "best_sellers") {
            return "⭐ **بہترین فروخت ہونے والی پروڈکٹس:**\n\n• iPhones\n• Samsung Galaxy\n• Nike Shoes\n• Branded Clothing\n\nمزید جاننے کے لیے ویب سائٹ دیکھیں!";
        }
        if (intent === "products") {
            return "🛍️ ہمارے پاس بہت سی پروڈکٹس ہیں۔\n\n🔹 کونسی کیٹیگری میں دلچسپی ہے؟\n🔹 کسی خاص پروڈکٹ کی تلاش ہے؟\n\nبتائیں، میں آپ کو راہ دکھاتا ہوں!";
        }
        
        // Offer responses
        if (intent === "sale") {
            return "🔥 **زبردست سیل جاری ہے!**\n\nہاٹ سیلنگ کیٹیگری میں بڑے ڈسکاؤنٹس!\nجلدی کریں، آفرز محدود ہیں!";
        }
        if (intent === "coupon") {
            return "🎟️ **کوپن کوڈز:**\n\nویب سائٹ کے بینرز پر موجودہ آفرز دیکھیں۔\nواٹس ایپ پر بھی اطلاع مل جاتی ہے۔";
        }
        if (intent === "offers") {
            return "🎉 **خصوصی آفرز:**\n\n✅ ویب سائٹ کے بینرز دیکھیں\n✅ ہاٹ سیلنگ کیٹیگری\n✅ بڑے ڈسکاؤنٹس\n\nکیا آپ کسی خاص پروڈکٹ پر آفر چاہتے ہیں؟";
        }
        
        // Contact responses
        if (intent === "contact_number") {
            return "📞 **ہم سے رابطہ کریں:**\n\n💬 WhatsApp: " + WHATSAPP_DISPLAY + "\n📧 Email: adnansdeals@gmail.com\n\nہم 10 AM سے 8 PM تک آن لائن ہیں!";
        }
        if (intent === "contact_email") {
            return "📧 **ای میل:**\n\nadnansdeals@gmail.com\n\nہم 24 گھنٹے میں جواب دیں گے۔";
        }
        if (intent === "contact") {
            return "📞 **رابطے کے ذرائع:**\n\n💬 WhatsApp: " + WHATSAPP_DISPLAY + "\n📧 Email: adnansdeals@gmail.com\n\nآپ کا پیغام آنے پر ہم جواب دیں گے!";
        }
        
        // Trust response
        if (intent === "trust") {
            return "✅ **100% اوریجنل پروڈکٹس!**\n\n🛡️ ہم کوالٹی کی گارنٹی دیتے ہیں\n🔒 7 دن واپسی کی پالیسی\n⭐ ہزاروں خوش کسٹمرز\n\nکوئی شک ہو تو پروڈکٹ کھول کر چیک کریں!";
        }
        
        // Warranty response
        if (intent === "warranty") {
            return "🔧 **وارنٹی کی معلومات:**\n\nوارنٹی پروڈکٹ کے مطابق مختلف ہوتی ہے۔\n📱 الیکٹرانکس پر عام طور پر 1 سال وارنٹی\n👕 کپڑوں پر کوئی وارنٹی نہیں\n\nمخصوص پروڈکٹ کے بارے میں بتائیں!";
        }
        
        // Stock responses
        if (intent === "out_of_stock") {
            return "⚠️ **آؤٹ آف اسٹاک!**\n\n🔄 دوبارہ اسٹاک میں آنے پر 'Notify Me' پر کلک کریں۔\nیا واٹس ایپ کریں، ہم بتا دیں گے!";
        }
        if (intent === "stock") {
            return "🏠 **ہماری دکان:**\n\nہماری دکان آن لائن ہے۔ پورے پاکستان میں ڈیلیوری ہوتی ہے۔\nتمام پروڈکٹس آن لائن دستیاب ہیں۔";
        }
        
        // Human Support
        if (intent === "human_support") {
            sendHumanSupportMessage();
            return "👨‍💼 **آپ نے ہیومن سپورٹ کے لیے کہا ہے۔**\n\nبراہ کرم واٹس ایپ پر میسج کریں، ہم جلد جواب دیں گے!\n🟢 **واٹس ایپ لنک:** https://wa.me/" + WHATSAPP_NUMBER + "\n\nآپ کا میسج خودکار بھیج دیا گیا ہے۔ شکریہ!";
        }
        
        // Name capture
        if (intent === "capture_name") {
            let nameMatch = message.match(/(?:my name is|mera naam|mai hun|میں ہوں|میرا نام)\s+([\u0600-\u06FF\w]+)/i);
            if (nameMatch && nameMatch[1]) {
                userName = nameMatch[1].trim();
                return `ماشاءاللہ! 😊 بہت خوب نام ہے ${userName}!\n\nاب بتائیں، میں Adnan Deals کے بارے میں آپ کی کیا مدد کر سکتا ہوں؟\n\n📦 ڈیلیوری\n💳 پیمنٹ\n🛍️ پروڈکٹس\n🔄 واپسی\n📞 رابطہ`;
            }
            return "آپ کا نام کیا ہے؟ 😊 (مثال: Mera naam Ali hai)";
        }
        
        // Joke
        if (intent === "joke") {
            const jokes = [
                "😄 **سوال:** کمپیوٹر کو بخار کیوں ہوا؟\n**جواب:** اس کا ایئر فلٹر بند تھا!\n\n😂",
                "😄 **سوال:** انڈے نے فون کیوں کیا؟\n**جواب:** اپنی 'شیل' ف گرانے کے لیے!\n\n😂",
                "😄 **سوال:** ڈاکٹر کو انٹرنیٹ کیوں پسند ہے؟\n**جواب:** کیونکہ وہاں 'بیماریاں' ڈھونڈنا آسان ہے!\n\n😂"
            ];
            return jokes[Math.floor(Math.random() * jokes.length)];
        }
        
        // Emotion responses
        if (intent === "sad") {
            return "😟 **پریشان نہ ہوں!**\n\nمیں آپ کی مدد کر سکتا ہوں۔ بتائیں کیا مسئلہ ہے؟\nیا آپ واٹس ایپ کر سکتے ہیں: " + WHATSAPP_DISPLAY;
        }
        if (intent === "happy") {
            return "😊 **خوش سن کر بہت اچھا لگا!**\n\nاللہ ہمیشہ خوش رکھے!\n\nAdnan Deals کے بارے میں کچھ پوچھنا چاہیں گے؟";
        }
        
        // Smart fallback
        var randomFallbacks = [
            "😊 معاف کیجیے! میں ابھی یہ نہیں سمجھ سکا۔\n\nکیا آپ جاننا چاہیں گے:\n📦 ڈیلیوری کا وقت\n💳 پیمنٹ کا طریقہ\n🛍️ ہماری پروڈکٹس\n📞 ہم سے رابطہ\n🔄 واپسی کی پالیسی\n\nبراہ کرم تھوڑا واضح بتائیں، میں ضرور مدد کروں گا!",
            "🤔 میں پوری کوشش کر رہا ہوں سمجھنے کی!\n\nآپ ان topics کے بارے میں پوچھ سکتے ہیں:\n📦 ڈیلیوری\n💳 پیمنٹ\n🛍️ پروڈکٹس\n🔄 واپسی\n📞 رابطہ\n\nذرا تفصیل سے بتائیں!",
            "😊 جی! میں Adnan Deals کے بارے میں ہر سوال کا جواب دینے کے لیے حاضر ہوں۔\n\nبتائیں:\n📦 ڈیلیوری کب ہوگی؟\n💳 پیمنٹ کیسے کریں؟\n🛍️ کون سی پروڈکٹس ہیں؟\n🔄 واپسی کیسے کریں؟\n📞 آپ کا نمبر کیا ہے؟\n\nپوچھیں، میں جواب دیتا ہوں!"
        ];
        return randomFallbacks[Math.floor(Math.random() * randomFallbacks.length)];
    }
    
    function sendHumanSupportMessage() {
        let autoMessage = "Hello Adnan Deals! 👋\n\n";
        autoMessage += "میں آپ کے چیٹ بوٹ سے بات کر رہا تھا لیکن مجھے آپ کی ذاتی مدد چاہیے۔\n\n";
        if (userName) {
            autoMessage += `Customer Name: ${userName}\n`;
        }
        autoMessage += `Time: ${new Date().toLocaleString()}\n\n`;
        autoMessage += "Please help me with my query. Thank you!";
        
        const encodedMessage = encodeURIComponent(autoMessage);
        const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;
        window.open(whatsappUrl, '_blank');
    }
    
    // ==================== UI FUNCTIONS ====================
    async function addMessage(text, isUser) {
        const container = document.getElementById('chatbot-messages');
        if (!container) return;
        const div = document.createElement('div');
        div.className = `message ${isUser ? 'user' : 'bot'}`;
        let displayText = text;
        if (!isUser) {
            displayText = text.replace(/\n/g, '<br>');
        }
        div.innerHTML = `<div class="message-content">${displayText}</div>`;
        container.appendChild(div);
        container.scrollTop = container.scrollHeight;
    }
    
    async function addTypingMessage(text) {
        const container = document.getElementById('chatbot-messages');
        if (!container) return;
        const div = document.createElement('div');
        div.className = 'message bot';
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        contentDiv.innerHTML = '';
        div.appendChild(contentDiv);
        container.appendChild(div);
        container.scrollTop = container.scrollHeight;
        
        for (let i = 0; i < text.length; i++) {
            contentDiv.innerHTML += text[i];
            await new Promise(resolve => setTimeout(resolve, Math.random() * 15 + 15));
            container.scrollTop = container.scrollHeight;
        }
    }
    
    function showTyping() {
        const container = document.getElementById('chatbot-messages');
        if (!container) return;
        const typingDiv = document.createElement('div');
        typingDiv.className = 'message bot';
        typingDiv.id = 'typing-indicator';
        typingDiv.innerHTML = `<div class="typing-indicator"><span></span><span></span><span></span></div>`;
        container.appendChild(typingDiv);
        container.scrollTop = container.scrollHeight;
        isTyping = true;
    }
    
    function hideTyping() {
        const indicator = document.getElementById('typing-indicator');
        if (indicator) indicator.remove();
        isTyping = false;
    }
    
    async function processMessage(message) {
        if (!message.trim()) return;
        
        conversationHistory.push({ role: "user", content: message, time: Date.now() });
        if (conversationHistory.length > 10) conversationHistory.shift();
        
        await addMessage(message, true);
        showTyping();
        await new Promise(resolve => setTimeout(resolve, 600 + Math.random() * 400));
        
        const response = getResponse(message);
        
        hideTyping();
        await addTypingMessage(response);
    }
    
    function sendMessage() {
        const input = document.getElementById('chatbot-input');
        const msg = input.value.trim();
        if (msg && !isTyping) {
            input.value = '';
            processMessage(msg);
        }
    }
    
    // ==================== MAKE DRAGGABLE ====================
    function makeDraggable(element) {
        let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
        const dragHandle = element.querySelector('.drag-area');
        if (!dragHandle) return;
        
        dragHandle.style.cursor = 'move';
        dragHandle.style.userSelect = 'none';
        
        dragHandle.onmousedown = dragMouseDown;
        dragHandle.ontouchstart = dragTouchStart;
        
        function dragMouseDown(e) {
            e = e || window.event;
            e.preventDefault();
            pos3 = e.clientX;
            pos4 = e.clientY;
            document.onmouseup = closeDragElement;
            document.onmousemove = elementDrag;
        }
        
        function dragTouchStart(e) {
            e = e || window.event;
            e.preventDefault();
            const touch = e.touches[0];
            pos3 = touch.clientX;
            pos4 = touch.clientY;
            document.ontouchend = closeDragElement;
            document.ontouchmove = elementTouchDrag;
        }
        
        function elementDrag(e) {
            e = e || window.event;
            e.preventDefault();
            pos1 = pos3 - e.clientX;
            pos2 = pos4 - e.clientY;
            pos3 = e.clientX;
            pos4 = e.clientY;
            
            let newTop = element.offsetTop - pos2;
            let newLeft = element.offsetLeft - pos1;
            const maxTop = window.innerHeight - element.offsetHeight - 20;
            const maxLeft = window.innerWidth - element.offsetWidth - 20;
            newTop = Math.min(Math.max(0, newTop), maxTop);
            newLeft = Math.min(Math.max(0, newLeft), maxLeft);
            
            element.style.top = newTop + 'px';
            element.style.left = newLeft + 'px';
            element.style.bottom = 'auto';
            element.style.right = 'auto';
        }
        
        function elementTouchDrag(e) {
            e = e || window.event;
            e.preventDefault();
            const touch = e.touches[0];
            pos1 = pos3 - touch.clientX;
            pos2 = pos4 - touch.clientY;
            pos3 = touch.clientX;
            pos4 = touch.clientY;
            
            let newTop = element.offsetTop - pos2;
            let newLeft = element.offsetLeft - pos1;
            const maxTop = window.innerHeight - element.offsetHeight - 20;
            const maxLeft = window.innerWidth - element.offsetWidth - 20;
            newTop = Math.min(Math.max(0, newTop), maxTop);
            newLeft = Math.min(Math.max(0, newLeft), maxLeft);
            
            element.style.top = newTop + 'px';
            element.style.left = newLeft + 'px';
            element.style.bottom = 'auto';
            element.style.right = 'auto';
        }
        
        function closeDragElement() {
            document.onmouseup = null;
            document.onmousemove = null;
            document.ontouchend = null;
            document.ontouchmove = null;
        }
    }
    
    // ==================== QUICK REPLY BUTTONS ====================
    const QUICK = [
        "📦 ڈیلیوری کب؟",
        "💳 پیمنٹ کیسے؟",
        "🔍 آرڈر ٹریک کریں",
        "📞 واٹس ایپ نمبر",
        "🔥 آفرز اور ڈیلز",
        "🔄 واپسی پالیسی",
        "🛡️ اوریجنل ہے؟",
        "👨‍💼 ہیومن سپورٹ"
    ];
    
    // ==================== INIT ====================
    function init() {
        let win = document.getElementById('chatbot-window');
        
        if (!win) {
            const html = `
                <div class="chatbot-window" id="chatbot-window">
                    <div class="chatbot-header">
                        <div class="drag-area">
                            <i class="fa-solid fa-robot"></i>
                            <h3>Adnan Deals Assistant</h3>
                        </div>
                        <button class="close-chatbot" id="close-chatbot">
                            <i class="fa-solid fa-xmark"></i>
                        </button>
                    </div>
                    <div class="chatbot-messages" id="chatbot-messages">
                        <div class="message bot">
                            <div class="message-content">
                                👋 Assalamu Alaikum! I'm Adnan Deals Assistant!<br><br>
                                💬 I can help you with:<br><br>
                                📦 Delivery (Free • 2-4 days)<br>
                                💳 Payment (COD / EasyPaisa)<br>
                                📞 WhatsApp: ${WHATSAPP_DISPLAY}<br>
                                🔄 7 Days Return Policy<br>
                                🛍️ 8 Product Categories<br>
                                📍 Delivery across Pakistan<br><br>
                                Ask me anything about Adnan Deals! 😊
                            </div>
                        </div>
                    </div>
                    <div class="quick-replies" id="quick-replies">
                        ${QUICK.map(q => `<button class="quick-reply-btn">${q}</button>`).join('')}
                    </div>
                    <div class="chatbot-input-area">
                        <input type="text" id="chatbot-input" placeholder="Ask about Adnan Deals... (Urdu/English)" autocomplete="off">
                        <button id="chatbot-send"><i class="fa-solid fa-paper-plane"></i></button>
                    </div>
                </div>
            `;
            document.body.insertAdjacentHTML('beforeend', html);
            win = document.getElementById('chatbot-window');
        }
        
        makeDraggable(win);
        
        const btn = document.getElementById('chatbot-button');
        const close = document.getElementById('close-chatbot');
        const send = document.getElementById('chatbot-send');
        const inp = document.getElementById('chatbot-input');
        
        if (btn) {
            btn.onclick = () => {
                if (win) {
                    win.classList.toggle('active');
                    if (win.classList.contains('active') && inp) inp.focus();
                }
            };
        }
        if (close) {
            close.onclick = () => {
                if (win) win.classList.remove('active');
            };
        }
        if (send) send.onclick = sendMessage;
        if (inp) inp.onkeypress = (e) => { if (e.key === 'Enter') sendMessage(); };
        
        document.querySelectorAll('.quick-reply-btn').forEach(btn => {
            btn.onclick = () => {
                let msg = btn.textContent;
                if (inp) inp.value = msg;
                sendMessage();
            };
        });
    }
    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
    
})();