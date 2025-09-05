// ARGS Food Ventures - Main JavaScript File

class ARGSFoodApp {
    constructor() {
        this.currentSection = 'home';
        this.isScrolling = false;
        this.lastScrollY = 0;
        this.preferences = this.loadPreferences();
        this.init();
    }

    init() {
        console.log('Initializing ARGS Food App...');
        this.setupEventListeners();
        this.setupSmoothScrolling();
        this.setupScrollAnimations();
        this.setupNavbarScroll();
        this.setupPreloadImages();
        this.setupKeyboardShortcuts();
        this.setupProgressIndicator();
        
        // Show home section by default
        this.showSection('home');
        console.log('App initialized successfully');
        
        // Register service worker
        this.registerServiceWorker();
    }

    setupEventListeners() {
        console.log('Setting up event listeners...');
        
        // Mobile menu overlay click
        const mobileOverlay = document.querySelector('#mobile-nav-overlay');
        if (mobileOverlay) {
            mobileOverlay.addEventListener('click', (e) => {
                // Close if clicking the overlay background, not the content
                if (e.target === mobileOverlay) {
                    this.closeMobileMenu();
                }
            });
        }

        // Navigation links - more specific selector for both desktop and mobile
        const navLinks = document.querySelectorAll('.nav-link, .mobile-nav-link, a[href^="#"]');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const href = link.getAttribute('href');
                if (href && href.startsWith('#')) {
                    const targetId = href.substring(1);
                    console.log('Navigating to:', targetId);
                    this.showSection(targetId);
                    this.closeMobileMenu(); // Close mobile menu on navigation
                }
            });
        });

        // Mobile menu toggle - updated for new design
        const mobileMenuToggle = document.querySelector('#mobile-menu-btn');
        if (mobileMenuToggle) {
            mobileMenuToggle.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Mobile menu toggle clicked');
                this.toggleMobileMenu();
            });
        }

        // Mobile menu close button
        const mobileCloseBtn = document.querySelector('#mobile-close-btn');
        if (mobileCloseBtn) {
            mobileCloseBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Mobile menu close clicked');
                this.closeMobileMenu();
            });
        }

        // Menu filter buttons
        const filterButtons = document.querySelectorAll('.filter-btn');
        filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const filter = btn.dataset.filter;
                console.log('Menu filter clicked:', filter);
                this.filterMenu(filter);
                this.setActiveFilter(btn);
            });
        });

        // Gallery filter buttons
        const galleryFilterButtons = document.querySelectorAll('.gallery-filter-btn');
        galleryFilterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const filter = btn.dataset.filter;
                console.log('Gallery filter clicked:', filter);
                this.filterGallery(filter);
                this.setActiveGalleryFilter(btn);
            });
        });

        // Gallery items
        const galleryCards = document.querySelectorAll('.gallery-card');
        galleryCards.forEach(card => {
            card.addEventListener('click', (e) => {
                e.preventDefault();
                const imageName = card.dataset.image;
                console.log('Gallery card clicked:', imageName);
                this.openGalleryModal(imageName);
            });
        });

        // Contact form
        const contactForm = document.getElementById('contact-form');
        if (contactForm) {
            contactForm.addEventListener('submit', (e) => {
                e.preventDefault();
                console.log('Contact form submitted');
                this.handleContactForm(e);
            });
            
            // Auto-save form data as user types
            const formInputs = contactForm.querySelectorAll('input, textarea, select');
            formInputs.forEach(input => {
                input.addEventListener('input', this.throttle(() => {
                    this.autoSaveFormData();
                }, 1000));
                
                input.addEventListener('blur', () => {
                    this.validateField(input);
                });
            });
            
            // Restore saved form data
            this.restoreFormData();
        }

        // Modal close handlers
        const modalOverlay = document.querySelector('.modal-overlay');
        if (modalOverlay) {
            modalOverlay.addEventListener('click', () => {
                this.closeGalleryModal();
            });
        }

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeGalleryModal();
                this.closeMobileMenu();
            }
        });

        // Window resize
        window.addEventListener('resize', () => {
            if (window.innerWidth > 768) {
                this.closeMobileMenu();
            }
            this.handleResize();
        });

        // Scroll events
        window.addEventListener('scroll', this.throttle(() => {
            this.handleNavbarScroll();
            this.updateProgressIndicator();
        }, 16));

        // Page visibility change
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                this.refreshAnimations();
            }
        });

        console.log('Event listeners setup complete');
    }

    showSection(sectionId) {
        console.log('Showing section:', sectionId);
        
        // Hide all sections
        const allSections = document.querySelectorAll('.page-section');
        allSections.forEach(section => {
            section.classList.remove('active');
            section.style.display = 'none';
        });

        // Show target section
        const targetSection = document.getElementById(sectionId);
        if (targetSection) {
            targetSection.classList.add('active');
            targetSection.style.display = 'block';
            this.currentSection = sectionId;
            
            console.log('Section shown:', sectionId);
            
            // Update navigation active states
            this.updateNavigationState(sectionId);
            
            // Scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
            
            // Trigger entrance animations
            setTimeout(() => {
                this.triggerSectionAnimations(targetSection);
            }, 100);
            
            // Update page title
            this.updatePageTitle(sectionId);
        } else {
            console.error('Section not found:', sectionId);
        }
    }

    updateNavigationState(activeId) {
        console.log('Updating navigation state for:', activeId);
        
        // Update desktop navigation
        const desktopNavLinks = document.querySelectorAll('.nav-link');
        desktopNavLinks.forEach(link => {
            link.classList.remove('active');
            const href = link.getAttribute('href');
            if (href === `#${activeId}`) {
                link.classList.add('active');
            }
        });
        
        // Update mobile navigation
        const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
        mobileNavLinks.forEach(link => {
            link.classList.remove('active');
            const href = link.getAttribute('href');
            if (href === `#${activeId}`) {
                link.classList.add('active');
            }
        });
    }

    toggleMobileMenu() {
        const mobileOverlay = document.querySelector('#mobile-nav-overlay');
        const toggleBtn = document.querySelector('#mobile-menu-btn');
        
        console.log('Toggle mobile menu');
        
        if (mobileOverlay && toggleBtn) {
            const isHidden = !mobileOverlay.classList.contains('show');
            
            if (isHidden) {
                mobileOverlay.classList.add('show');
                toggleBtn.classList.add('active');
                document.body.style.overflow = 'hidden';
            } else {
                mobileOverlay.classList.remove('show');
                toggleBtn.classList.remove('active');
                document.body.style.overflow = '';
            }
            
            console.log('Mobile menu toggled, show:', isHidden);
        }
    }

    closeMobileMenu() {
        const mobileOverlay = document.querySelector('#mobile-nav-overlay');
        const toggleBtn = document.querySelector('#mobile-menu-btn');
        
        if (mobileOverlay && toggleBtn) {
            mobileOverlay.classList.remove('show');
            toggleBtn.classList.remove('active');
            document.body.style.overflow = '';
            console.log('Mobile menu closed');
        }
    }

    filterMenu(category) {
        console.log('Filtering menu by category:', category);
        
        const menuItems = document.querySelectorAll('.menu-item');
        let visibleCount = 0;
        
        menuItems.forEach((item, index) => {
            const itemCategory = item.dataset.category;
            
            if (category === 'all' || itemCategory === category) {
                item.classList.remove('hidden');
                item.style.display = 'block';
                
                // Add stagger effect
                setTimeout(() => {
                    item.style.animation = 'fadeInUp 0.4s ease-out forwards';
                }, index * 50);
                
                visibleCount++;
            } else {
                item.classList.add('hidden');
                item.style.display = 'none';
            }
        });
        
        console.log(`Menu filtered: ${visibleCount} items visible`);
    }

    setActiveFilter(activeBtn) {
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        activeBtn.classList.add('active');
        console.log('Active filter set:', activeBtn.dataset.filter);
    }

    filterGallery(category) {
        console.log('Filtering gallery by category:', category);
        
        const galleryItems = document.querySelectorAll('.gallery-item');
        let visibleCount = 0;
        
        galleryItems.forEach((item, index) => {
            const itemCategory = item.dataset.category;
            
            if (category === 'all' || itemCategory === category) {
                item.classList.remove('hidden');
                item.style.display = 'block';
                
                // Add stagger effect
                setTimeout(() => {
                    item.style.animation = 'fadeInUp 0.4s ease-out forwards';
                }, index * 50);
                
                visibleCount++;
            } else {
                item.classList.add('hidden');
                item.style.display = 'none';
            }
        });
        
        console.log(`Gallery filtered: ${visibleCount} items visible`);
    }

    setActiveGalleryFilter(activeBtn) {
        document.querySelectorAll('.gallery-filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        activeBtn.classList.add('active');
        console.log('Active gallery filter set:', activeBtn.dataset.filter);
    }

    openGalleryModal(imageName) {
        console.log('Opening gallery modal for:', imageName);
        
        const modal = document.getElementById('gallery-modal');
        const modalTitle = document.getElementById('modal-image-title');
        const modalIcon = document.getElementById('modal-image-icon');
        
        if (modal && modalTitle && modalIcon) {
            // Set image content based on name
            modalTitle.textContent = imageName;
            
            // Set appropriate icon based on image type
            const iconMap = {
                'Sweet Display Counter': '🍬',
                'Wedding Buffet Setup': '💒',
                'Corporate Event Catering': '🏢',
                'Traditional Sweets Variety': '🧁',
                'Festival Special Arrangements': '🎉',
                'Fresh Sweet Making Process': '👨‍🍳',
                'Elegant Buffet Presentation': '🍽️',
                'Happy Customers at Events': '😊'
            };
            
            modalIcon.textContent = iconMap[imageName] || '🖼️';
            
            modal.classList.remove('hidden');
            modal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
            
            console.log('Gallery modal opened');
        } else {
            console.error('Modal elements not found');
        }
    }

    closeGalleryModal() {
        const modal = document.getElementById('gallery-modal');
        if (modal) {
            modal.classList.add('hidden');
            modal.style.display = 'none';
            document.body.style.overflow = '';
            console.log('Gallery modal closed');
        }
    }

    handleContactForm(e) {
        const form = e.target;
        const formData = new FormData(form);
        const feedback = document.getElementById('form-feedback');
        
        console.log('Processing contact form...');
        
        // Get form values
        const name = formData.get('name')?.trim() || '';
        const phone = formData.get('phone')?.trim() || '';
        const email = formData.get('email')?.trim() || '';
        const message = formData.get('message')?.trim() || '';
        const occasion = formData.get('occasion') || '';
        const guests = formData.get('guests') || '';
        const date = formData.get('date') || '';
        
        // Clear previous states
        this.clearFormErrors();
        
        let hasErrors = false;
        
        // Validate required fields
        if (!name) {
            this.showFieldError('name', 'Name is required');
            hasErrors = true;
        } else if (name.length < 2) {
            this.showFieldError('name', 'Name must be at least 2 characters');
            hasErrors = true;
        } else {
            this.showFieldSuccess('name');
        }
        
        if (!phone) {
            this.showFieldError('phone', 'Phone number is required');
            hasErrors = true;
        } else if (!this.isValidPhone(phone)) {
            this.showFieldError('phone', 'Please enter a valid phone number');
            hasErrors = true;
        } else {
            this.showFieldSuccess('phone');
        }
        
        if (email && !this.isValidEmail(email)) {
            this.showFieldError('email', 'Please enter a valid email address');
            hasErrors = true;
        } else if (email) {
            this.showFieldSuccess('email');
        }
        
        if (!message) {
            this.showFieldError('message', 'Message is required');
            hasErrors = true;
        } else if (message.length < 10) {
            this.showFieldError('message', 'Please provide more details (at least 10 characters)');
            hasErrors = true;
        } else {
            this.showFieldSuccess('message');
        }
        
        if (guests && (guests < 1 || guests > 5000)) {
            this.showFieldError('guests', 'Please enter a valid number of guests (1-5000)');
            hasErrors = true;
        } else if (guests) {
            this.showFieldSuccess('guests');
        }
        
        if (hasErrors) {
            this.showFormFeedback('Please fix the errors above', 'error');
            console.log('Form validation failed');
            return;
        }
        
        // Show loading state
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.innerHTML = '<span>Sending...</span>';
        submitBtn.disabled = true;
        submitBtn.classList.add('loading');
        
        // Simulate form submission
        setTimeout(() => {
            // Create enhanced mailto link with form data
            const subject = encodeURIComponent(`${occasion ? occasion.charAt(0).toUpperCase() + occasion.slice(1) + ' ' : ''}Inquiry from ${name}`);
            const body = encodeURIComponent(`
Dear ARGS Food Ventures,

I would like to inquire about your services:

--- CONTACT DETAILS ---
Name: ${name}
Phone: ${phone}
Email: ${email || 'Not provided'}

--- EVENT DETAILS ---
Occasion: ${occasion || 'Not specified'}
Expected Guests: ${guests || 'Not specified'}
Event Date: ${date || 'Not specified'}

--- MESSAGE ---
${message}

--- ADDITIONAL INFO ---
I am interested in learning more about your catering packages and sweet options.

Please contact me at your earliest convenience.

Thank you!

---
Sent from ARGS Food Ventures website
            `);
            
            const mailtoLink = `mailto:info@argsfoodventures.com?subject=${subject}&body=${body}`;
            
            // Try to open email client
            try {
                window.open(mailtoLink);
                this.showFormFeedback('Thank you for your inquiry! Your email client should open with your message. You can also call us directly at +91-9876543210 for immediate assistance.', 'success');
                form.reset();
                this.clearFormErrors();
                this.clearFormDraft();
                console.log('Form submitted successfully');
            } catch (error) {
                this.showFormFeedback('There was an error opening your email client. Please call us directly at +91-9876543210 or email info@argsfoodventures.com', 'error');
                console.error('Email client error:', error);
            }
            
            // Reset button
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
            submitBtn.classList.remove('loading');
            
        }, 1500);
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    isValidPhone(phone) {
        // Enhanced phone validation for Indian numbers
        const phoneRegex = /^[\+]?[0-9\s\-\(\)]{10,}$/;
        return phoneRegex.test(phone);
    }

    showFieldError(fieldName, message) {
        const field = document.getElementById(fieldName);
        if (field) {
            field.classList.add('error');
            field.classList.remove('success');
            
            // Create or update error message
            let errorElement = field.parentNode.querySelector('.error-message');
            if (!errorElement) {
                errorElement = document.createElement('div');
                errorElement.className = 'error-message text-red-500 text-sm mt-1';
                field.parentNode.appendChild(errorElement);
            }
            errorElement.textContent = message;
        }
    }

    showFieldSuccess(fieldName) {
        const field = document.getElementById(fieldName);
        if (field) {
            field.classList.remove('error');
            field.classList.add('success');
            
            // Remove any existing error message
            const errorElement = field.parentNode.querySelector('.error-message');
            if (errorElement) {
                errorElement.remove();
            }
        }
    }

    clearFormErrors() {
        document.querySelectorAll('.form-control').forEach(field => {
            field.classList.remove('error', 'success');
        });
        
        document.querySelectorAll('.error-message').forEach(error => {
            error.remove();
        });
    }

    showFormFeedback(message, type) {
        const feedback = document.getElementById('form-feedback');
        if (feedback) {
            feedback.textContent = message;
            feedback.className = `mt-4 p-3 rounded ${type === 'success' ? 'bg-green-100 text-green-700 border border-green-300' : 'bg-red-100 text-red-700 border border-red-300'}`;
            feedback.classList.remove('hidden');
            feedback.style.display = 'block';
            
            // Auto-hide success messages after 10 seconds
            if (type === 'success') {
                setTimeout(() => {
                    feedback.classList.add('hidden');
                    feedback.style.display = 'none';
                }, 10000);
            }
        }
    }

    setupSmoothScrolling() {
        // This is handled by the main navigation event listeners
        console.log('Smooth scrolling setup complete');
    }

    setupScrollAnimations() {
        // Intersection Observer for scroll-triggered animations
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, observerOptions);
        
        // Observe elements that should animate on scroll
        document.querySelectorAll('.feature-card, .testimonial-card, .menu-card, .package-card, .occasion-card').forEach(el => {
            el.classList.add('fade-in');
            observer.observe(el);
        });
    }

    triggerSectionAnimations(section) {
        // Reset and trigger animations for newly shown sections
        const animatedElements = section.querySelectorAll('.fade-in');
        
        animatedElements.forEach((el, index) => {
            el.classList.remove('visible');
            setTimeout(() => {
                el.classList.add('visible');
            }, index * 100);
        });
    }

    updatePageTitle(sectionId) {
        const titles = {
            'home': 'ARGS Food Ventures - Traditional Sweets & Buffet Catering',
            'menu': 'Sweet Menu - ARGS Food Ventures',
            'catering': 'Catering Packages - ARGS Food Ventures',
            'about': 'About Us - ARGS Food Ventures',
            'gallery': 'Gallery - ARGS Food Ventures',
            'contact': 'Contact Us - ARGS Food Ventures'
        };
        
        document.title = titles[sectionId] || titles['home'];
    }

    // New utility methods
    loadPreferences() {
        try {
            const saved = localStorage.getItem('args-food-preferences');
            return saved ? JSON.parse(saved) : {
                theme: 'auto',
                animations: true,
                lastVisit: null
            };
        } catch (error) {
            console.warn('Failed to load preferences:', error);
            return { theme: 'auto', animations: true, lastVisit: null };
        }
    }

    savePreferences() {
        try {
            this.preferences.lastVisit = new Date().toISOString();
            localStorage.setItem('args-food-preferences', JSON.stringify(this.preferences));
        } catch (error) {
            console.warn('Failed to save preferences:', error);
        }
    }

    setupNavbarScroll() {
        this.lastScrollY = window.scrollY;
    }

    handleNavbarScroll() {
        const navbar = document.querySelector('.navbar');
        const currentScrollY = window.scrollY;
        
        if (currentScrollY > 100) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        
        // Hide/show navbar on scroll (only hide when scrolling down past 200px)
        if (currentScrollY > this.lastScrollY && currentScrollY > 200) {
            navbar.style.transform = 'translateY(-100%)';
        } else {
            navbar.style.transform = 'translateY(0)';
        }
        
        this.lastScrollY = currentScrollY <= 0 ? 0 : currentScrollY; // For Mobile or negative scrolling
    }

    setupPreloadImages() {
        // Preload critical images for better performance
        const imageUrls = [
            // Add any actual image URLs here when available
        ];
        
        imageUrls.forEach(url => {
            const img = new Image();
            img.src = url;
        });
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Only handle shortcuts when not typing in inputs
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
                return;
            }
            
            switch(e.key) {
                case '1':
                    this.showSection('home');
                    break;
                case '2':
                    this.showSection('menu');
                    break;
                case '3':
                    this.showSection('catering');
                    break;
                case '4':
                    this.showSection('about');
                    break;
                case '5':
                    this.showSection('gallery');
                    break;
                case '6':
                    this.showSection('contact');
                    break;
                case 'h':
                case 'H':
                    this.showSection('home');
                    break;
                case '/':
                    e.preventDefault();
                    this.showKeyboardHelp();
                    break;
            }
        });
    }

    setupProgressIndicator() {
        // Create progress bar
        const progressBar = document.createElement('div');
        progressBar.className = 'scroll-progress';
        progressBar.innerHTML = '<div class="scroll-progress-bar"></div>';
        document.body.appendChild(progressBar);
    }

    updateProgressIndicator() {
        const progressBar = document.querySelector('.scroll-progress-bar');
        if (progressBar) {
            const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
            const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            const scrolled = (winScroll / height) * 100;
            progressBar.style.width = scrolled + '%';
        }
    }

    showKeyboardHelp() {
        const helpModal = document.createElement('div');
        helpModal.className = 'keyboard-help-modal';
        helpModal.innerHTML = `
            <div class="keyboard-help-content">
                <h3>Keyboard Shortcuts</h3>
                <div class="shortcuts-grid">
                    <div><kbd>1-6</kbd> Navigate to sections</div>
                    <div><kbd>H</kbd> Go to Home</div>
                    <div><kbd>Esc</kbd> Close modals</div>
                    <div><kbd>/</kbd> Show this help</div>
                </div>
                <button onclick="this.parentElement.parentElement.remove()">Close</button>
            </div>
        `;
        document.body.appendChild(helpModal);
        
        setTimeout(() => {
            if (helpModal.parentElement) {
                helpModal.remove();
            }
        }, 5000);
    }

    handleResize() {
        // Recalculate animations and layouts on resize
        this.triggerSectionAnimations(document.querySelector('.page-section.active'));
    }

    refreshAnimations() {
        // Refresh animations when page becomes visible again
        if (this.preferences.animations) {
            const activeSection = document.querySelector('.page-section.active');
            if (activeSection) {
                this.triggerSectionAnimations(activeSection);
            }
        }
    }

    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        }
    }

    // Form enhancement methods
    autoSaveFormData() {
        const form = document.getElementById('contact-form');
        if (!form) return;
        
        const formData = new FormData(form);
        const data = {};
        
        for (let [key, value] of formData.entries()) {
            if (value.trim()) {
                data[key] = value;
            }
        }
        
        try {
            localStorage.setItem('args-form-draft', JSON.stringify(data));
            this.showToast('Draft saved', 'info', 2000);
        } catch (error) {
            console.warn('Failed to save form draft:', error);
        }
    }

    restoreFormData() {
        try {
            const saved = localStorage.getItem('args-form-draft');
            if (saved) {
                const data = JSON.parse(saved);
                Object.keys(data).forEach(key => {
                    const field = document.getElementById(key);
                    if (field && data[key]) {
                        field.value = data[key];
                    }
                });
                this.showToast('Draft restored', 'success', 3000);
            }
        } catch (error) {
            console.warn('Failed to restore form data:', error);
        }
    }

    validateField(field) {
        const value = field.value.trim();
        const fieldName = field.name;
        
        // Clear previous validation
        field.classList.remove('error', 'success');
        
        switch(fieldName) {
            case 'name':
                if (value.length >= 2) {
                    this.showFieldSuccess(fieldName);
                } else if (value.length > 0) {
                    this.showFieldError(fieldName, 'Name must be at least 2 characters');
                }
                break;
                
            case 'phone':
                if (this.isValidPhone(value)) {
                    this.showFieldSuccess(fieldName);
                } else if (value.length > 0) {
                    this.showFieldError(fieldName, 'Please enter a valid phone number');
                }
                break;
                
            case 'email':
                if (value && this.isValidEmail(value)) {
                    this.showFieldSuccess(fieldName);
                } else if (value.length > 0) {
                    this.showFieldError(fieldName, 'Please enter a valid email address');
                }
                break;
                
            case 'message':
                if (value.length >= 10) {
                    this.showFieldSuccess(fieldName);
                } else if (value.length > 0) {
                    this.showFieldError(fieldName, 'Please provide more details');
                }
                break;
        }
    }

    showToast(message, type = 'info', duration = 3000) {
        // Remove existing toasts
        document.querySelectorAll('.toast').forEach(toast => toast.remove());
        
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <div class="toast-content">
                <span class="toast-icon">${this.getToastIcon(type)}</span>
                <span class="toast-message">${message}</span>
            </div>
        `;
        
        document.body.appendChild(toast);
        
        // Animate in
        setTimeout(() => toast.classList.add('show'), 100);
        
        // Auto remove
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                if (toast.parentElement) {
                    toast.remove();
                }
            }, 300);
        }, duration);
    }

    getToastIcon(type) {
        const icons = {
            'success': '✅',
            'error': '❌',
            'warning': '⚠️',
            'info': 'ℹ️'
        };
        return icons[type] || icons.info;
    }

    clearFormDraft() {
        try {
            localStorage.removeItem('args-form-draft');
        } catch (error) {
            console.warn('Failed to clear form draft:', error);
        }
    }

    registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            window.addEventListener('load', () => {
                navigator.serviceWorker.register('/sw.js')
                    .then(registration => {
                        console.log('SW registered: ', registration);
                        this.showToast('App is now available offline!', 'success', 4000);
                    })
                    .catch(registrationError => {
                        console.log('SW registration failed: ', registrationError);
                    });
            });
        }
    }
}

// Global functions for modal (called from HTML)
window.closeGalleryModal = function() {
    if (window.argsApp) {
        window.argsApp.closeGalleryModal();
    }
};

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing app...');
    const startTime = performance.now();
    
    window.argsApp = new ARGSFoodApp();
    
    const endTime = performance.now();
    console.log(`App initialization took ${endTime - startTime} milliseconds`);
    
    // Save preferences on page unload
    window.addEventListener('beforeunload', () => {
        if (window.argsApp) {
            window.argsApp.savePreferences();
        }
    });
    
    // Track page performance
    if ('performance' in window) {
        window.addEventListener('load', () => {
            setTimeout(() => {
                const perfData = performance.getEntriesByType('navigation')[0];
                console.log('Page Load Performance:', {
                    DOMContentLoaded: perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart,
                    LoadComplete: perfData.loadEventEnd - perfData.loadEventStart,
                    TotalTime: perfData.loadEventEnd - perfData.navigationStart
                });
            }, 0);
        });
    }
});

// Handle initial page load with hash
window.addEventListener('load', () => {
    const hash = window.location.hash.substring(1);
    if (hash && window.argsApp) {
        console.log('Loading with hash:', hash);
        window.argsApp.showSection(hash);
    }
});

// Utility class for additional UI features
class UIUtils {
    static showToast(message, type = 'info', duration = 3000) {
        console.log(`Toast: ${message} (${type})`);
        
        // Create toast notification
        const toast = document.createElement('div');
        toast.className = `fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg max-w-sm transition-all duration-300`;
        
        const bgColors = {
            'success': 'bg-green-500 text-white',
            'error': 'bg-red-500 text-white',
            'warning': 'bg-yellow-500 text-black',
            'info': 'bg-blue-500 text-white'
        };
        
        toast.className += ` ${bgColors[type] || bgColors.info}`;
        toast.innerHTML = `
            <div class="flex items-center">
                <span class="mr-2">${this.getToastIcon(type)}</span>
                <span>${message}</span>
                <button onclick="this.parentElement.parentElement.remove()" class="ml-4 hover:opacity-75">×</button>
            </div>
        `;
        
        document.body.appendChild(toast);
        
        // Auto remove
        setTimeout(() => {
            if (toast.parentElement) {
                toast.remove();
            }
        }, duration);
    }
    
    static getToastIcon(type) {
        const icons = {
            'success': '✓',
            'error': '✗',
            'warning': '⚠',
            'info': 'ℹ'
        };
        return icons[type] || icons.info;
    }
}

// Make UIUtils globally available
window.UIUtils = UIUtils;

console.log('ARGS Food Ventures app script loaded');