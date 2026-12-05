document.addEventListener('DOMContentLoaded', () => {
    /* ============================================================
       1. MENUJA MOBILE (HAMBURGER)
       ============================================================ */
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');
    const hamburgerIcon = hamburger ? hamburger.querySelector('i') : null;

    const setMenuOpen = (isOpen) => {
        if (!hamburger || !navLinks || !hamburgerIcon) return;
        navLinks.classList.toggle('active', isOpen);
        hamburger.setAttribute('aria-expanded', String(isOpen));
        hamburger.setAttribute('aria-label', isOpen ? 'Mbyll menunë' : 'Hap menunë');
        hamburgerIcon.classList.toggle('fa-bars', !isOpen);
        hamburgerIcon.classList.toggle('fa-times', isOpen);
    };

    if (hamburger && navLinks && hamburgerIcon) {
        hamburger.addEventListener('click', () => {
            setMenuOpen(hamburger.getAttribute('aria-expanded') !== 'true');
        });

        navLinks.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => setMenuOpen(false));
        });

        document.addEventListener('pointerdown', (event) => {
            if (navLinks.classList.contains('active') && !navLinks.contains(event.target) && !hamburger.contains(event.target)) {
                setMenuOpen(false);
            }
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && navLinks.classList.contains('active')) {
                setMenuOpen(false);
                hamburger.focus();
            }
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 820) setMenuOpen(false);
        });
    }

    /* ============================================================
       2. FORMA E KONTAKTIT → WHATSAPP
       ============================================================ */
    const contactForm = document.getElementById('contactForm');
    const formStatus = document.getElementById('formStatus');
    const whatsappNumber = '381638336323';

    if (contactForm && formStatus) {
        contactForm.addEventListener('submit', (event) => {
            event.preventDefault();
            formStatus.replaceChildren();
            
            // Përfshijmë edhe 'sherbimi' në listën e fushave
            const fields = ['emri', 'email', 'telefoni', 'sherbimi', 'mesazhi'].map((name) => contactForm.elements.namedItem(name));
            fields.forEach((field) => field && field.setCustomValidity(''));
            const [nameField, emailField, phoneField, serviceField, messageField] = fields;

            if (nameField && !nameField.value.trim()) nameField.setCustomValidity('Ju lutem shkruani emrin tuaj.');
            if (emailField && !emailField.value.trim()) emailField.setCustomValidity('Ju lutem shkruani adresën tuaj të email-it.');
            if (phoneField && !phoneField.value.trim()) phoneField.setCustomValidity('Ju lutem shkruani numrin tuaj të telefonit.');
            if (serviceField && !serviceField.value) serviceField.setCustomValidity('Ju lutem zgjidhni një shërbim.');
            if (messageField && !messageField.value.trim()) messageField.setCustomValidity('Ju lutem shkruani një mesazh.');

            if (!contactForm.reportValidity()) return;

            // Formatojmë mesazhin për WhatsApp
            const message = [
                '🏥 *Kërkesë e re nga uebfaqja Vita Home*', '',
                `👤 *Emri:* ${nameField.value.trim()}`,
                `📧 *Email:* ${emailField.value.trim()}`,
                `📞 *Telefoni:* ${phoneField.value.trim()}`,
                `🩺 *Shërbimi i zgjedhur:* ${serviceField.value}`,
                `📝 *Mesazhi:* ${messageField.value.trim()}`
            ].join('\n');

            const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
            const whatsappWindow = window.open(whatsappUrl, '_blank');

            if (whatsappWindow) {
                whatsappWindow.opener = null;
                contactForm.reset();
                formStatus.textContent = 'Mesazhi u përgatit në WhatsApp. Ju lutem dërgojeni aty për të përfunduar kërkesën.';
                return;
            }

            formStatus.append('WhatsApp nuk u hap automatikisht. ');
            const fallbackLink = document.createElement('a');
            fallbackLink.href = whatsappUrl;
            fallbackLink.target = '_blank';
            fallbackLink.rel = 'noopener noreferrer';
            fallbackLink.textContent = 'Hape mesazhin në WhatsApp';
            formStatus.append(fallbackLink);
        });
    }

    /* ============================================================
       3. BACK TO TOP + HEADER SCROLL STATE
       ============================================================ */
    const backToTop = document.getElementById('backToTop');
    const header = document.querySelector('header');

    const updateScrollState = () => {
        if (backToTop) backToTop.classList.toggle('show', window.scrollY > 400);
        if (header) header.classList.toggle('is-scrolled', window.scrollY > 40);
    };

    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });

    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    /* ============================================================
       4. GALERIA + LIGHTBOX
       ============================================================ */
    const galleryItems = document.querySelectorAll('.service-item');
    const lightbox = document.getElementById('lightbox');
    const lightboxImage = document.getElementById('lightboxImage');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const lightboxClose = document.getElementById('lightboxClose');
    const lightboxPrev = document.getElementById('lightboxPrev');
    const lightboxNext = document.getElementById('lightboxNext');

    if (lightbox && lightboxImage && galleryItems.length) {
        const galleryImages = Array.from(galleryItems, (item) => {
            const img = item.querySelector('.service-item-image img');
            const title = item.querySelector('.service-item-content h3');
            return {
                src: img ? img.src : '',
                caption: title ? title.textContent.trim() : ''
            };
        }).filter((img) => img.src);

        let currentIndex = 0;

        const updateLightbox = () => {
            const image = galleryImages[currentIndex];
            if (!image) return;
            lightboxImage.src = image.src;
            lightboxImage.alt = image.caption || 'Foto e zmadhuar';
            if (lightboxCaption) lightboxCaption.textContent = image.caption;
        };

        const openLightbox = (index) => {
            currentIndex = index;
            updateLightbox();
            lightbox.classList.add('active');
            lightbox.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
            if (lightboxClose) lightboxClose.focus();
        };

        const closeLightbox = () => {
            lightbox.classList.remove('active');
            lightbox.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
        };

        const showPrevious = () => {
            if (!galleryImages.length) return;
            currentIndex = (currentIndex - 1 + galleryImages.length) % galleryImages.length;
            updateLightbox();
        };

        const showNext = () => {
            if (!galleryImages.length) return;
            currentIndex = (currentIndex + 1) % galleryImages.length;
            updateLightbox();
        };

        galleryItems.forEach((item, index) => {
            item.addEventListener('click', () => openLightbox(index));
        });

        if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
        if (lightboxPrev) lightboxPrev.addEventListener('click', showPrevious);
        if (lightboxNext) lightboxNext.addEventListener('click', showNext);

        lightbox.addEventListener('click', (event) => {
            if (event.target === lightbox) closeLightbox();
        });

        document.addEventListener('keydown', (event) => {
            if (!lightbox.classList.contains('active')) return;
            if (event.key === 'Escape') closeLightbox();
            else if (event.key === 'ArrowLeft') showPrevious();
            else if (event.key === 'ArrowRight') showNext();
        });
    }

    /* ============================================================
       5. VIDEO ME ZË (Unmute Button)
       ============================================================ */
    const bgVideo = document.getElementById('bgVideo');
    const unmuteBtn = document.getElementById('unmuteBtn');

    if (bgVideo && unmuteBtn) {
        unmuteBtn.addEventListener('click', () => {
            if (bgVideo.muted) {
                bgVideo.muted = false;
                bgVideo.volume = 0.5;
                unmuteBtn.innerHTML = '<i class="fas fa-volume-up"></i>';
                unmuteBtn.classList.remove('is-muted');
                unmuteBtn.setAttribute('aria-label', 'Fik zërin e videos');
            } else {
                bgVideo.muted = true;
                unmuteBtn.innerHTML = '<i class="fas fa-volume-mute"></i>';
                unmuteBtn.classList.add('is-muted');
                unmuteBtn.setAttribute('aria-label', 'Ndez zërin e videos');
            }
        });
    }

    if (bgVideo && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        bgVideo.pause();
        bgVideo.removeAttribute('autoPlay');
    }
});

    /* ============================================================
       6. CHATBOT (ASISTENTI VIRTUAL)
       ============================================================ */
    const chatbotToggle = document.getElementById('chatbotToggle');
    const chatbotWindow = document.getElementById('chatbotWindow');
    const chatbotClose = document.getElementById('chatbotClose');
    const chatbotForm = document.getElementById('chatbotForm');
    const chatbotInput = document.getElementById('chatbotInput');
    const chatbotMessages = document.getElementById('chatbotMessages');
    const quickReplyBtns = document.querySelectorAll('.chatbot-quick-replies button');

    // Databaza e përgjigjeve të chatit
    const botResponses = {
        'shërbimet': 'Ne ofrojmë: Vizita Mjekësore, Infermieria, Përkujdesje për të Moshuarit, Terapia Intravaskulare, Matje & Monitorim dhe Kujdes i Veçantë. Për më shumë detaje, shikoni seksionin "Shërbimet".',
        'orari': 'Orari ynë është 08:00 - 18:00 nga e Hëna në të Shtunë. Për urgjencat, jemi në dispozicion 24/7!',
        'rezervim': 'Për të rezervuar një vizitë, mund të plotësoni formularin në seksionin "Kontakto" ose të na shkruani direkt në WhatsApp në numrin +381 63 8336 323.',
        'adresa': 'Ndodhemi në Preshevë dhe Bujanoc. Vizitat kryhen direkt në shtëpinë tuaj për komoditetin tuaj maksimal.',
        'çmimi': 'Çmimet variojnë në bazë të shërbimit që kërkoni. Ju lutem na kontaktoni në WhatsApp ose telefon për një ofertë të personalizuar.',
        'telefoni': 'Numri ynë i telefonit është +381 63 8336 323. Mund të na telefononi ose të na shkruani në WhatsApp në çdo kohë.',
        'pershendetje': 'Përshëndetje! Si mund t\'ju ndihmoj sot?',
        'faleminderit': 'Ju lutem! Nëse keni nevojë për diçka tjetër, jam këtu për t\'ju ndihmuar.',
        'default': 'Nuk e kuptova plotësisht pyetjen tuaj. Mund të provoni të pyesni për: Shërbimet, Orarin, Rezervimin, Adresën, Çmimet ose Telefonin. Ose mund të na shkruani direkt në WhatsApp!'
    };

    // Funksioni për të shtuar mesazhe
    const addMessage = (text, sender) => {
        const msgDiv = document.createElement('div');
        msgDiv.classList.add('chat-message', sender === 'user' ? 'user-message' : 'bot-message');
        msgDiv.innerHTML = text;
        chatbotMessages.appendChild(msgDiv);
        chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
    };

    // Funksioni për të marrë përgjigjen e botit
    const getBotResponse = (userText) => {
        const text = userText.toLowerCase();
        
        if (text.includes('shërbim') || text.includes('sherbim') || text.includes('ofertoni')) return botResponses['shërbimet'];
        if (text.includes('orar') || text.includes('kohë') || text.includes('hapur')) return botResponses['orari'];
        if (text.includes('rezerv') || text.includes('takim') || text.includes('vizit')) return botResponses['rezervim'];
        if (text.includes('adres') || text.includes('ku') || text.includes('ndodh')) return botResponses['adresa'];
        if (text.includes('çmim') || text.includes('cmim') || text.includes('kushton')) return botResponses['çmimi'];
        if (text.includes('telefon') || text.includes('numër') || text.includes('numer')) return botResponses['telefoni'];
        if (text.includes('përshëndetje') || text.includes('pershendetje') || text.includes('tungjatjeta') || text.includes('hello')) return botResponses['pershendetje'];
        if (text.includes('faleminderit') || text.includes('flm')) return botResponses['faleminderit'];
        
        return botResponses['default'];
    };

    if (chatbotToggle && chatbotWindow) {
        // Hap dhe mbyll chat-in
        chatbotToggle.addEventListener('click', () => {
            chatbotWindow.classList.add('active');
            chatbotToggle.classList.add('hidden');
            chatbotInput.focus();
        });

        chatbotClose.addEventListener('click', () => {
            chatbotWindow.classList.remove('active');
            chatbotToggle.classList.remove('hidden');
        });

        // Dërgimi i mesazhit me formë
        chatbotForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const userText = chatbotInput.value.trim();
            if (!userText) return;

            addMessage(userText, 'user');
            chatbotInput.value = '';

            // Simulon "po shkruan..."
            setTimeout(() => {
                const botReply = getBotResponse(userText);
                addMessage(botReply, 'bot');
            }, 600);
        });

        // Klikimi i opsioneve të shpejta
        quickReplyBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const replyKey = btn.getAttribute('data-reply');
                const userText = btn.textContent.trim();
                
                addMessage(userText, 'user');
                
                setTimeout(() => {
                    const botReply = botResponses[replyKey] || botResponses['default'];
                    addMessage(botReply, 'bot');
                }, 600);
            });
        });
    }