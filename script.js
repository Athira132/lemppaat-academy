/* ==========================================================================
   LEMPPAAT Academy Interactive Scripts
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    /* --------------------------------------------------------------------------
       1. Sticky Header Functionality
       -------------------------------------------------------------------------- */
    const header = document.getElementById('main-header');
    
    const handleScroll = () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };
    
    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Check scroll position on load


    /* --------------------------------------------------------------------------
       2. Mobile Drawer Navigation
       -------------------------------------------------------------------------- */
    const navToggle = document.getElementById('mobile-nav-toggle');
    const primaryNav = document.getElementById('primary-navigation');
    const navLinks = document.querySelectorAll('.nav-link');

    const toggleMenu = () => {
        const isVisible = primaryNav.getAttribute('data-visible') === 'true';
        primaryNav.setAttribute('data-visible', !isVisible);
        navToggle.setAttribute('aria-expanded', !isVisible);
        // Toggle body scroll to prevent background scrolling when menu is open
        document.body.style.overflow = isVisible ? 'auto' : 'hidden';
    };

    navToggle.addEventListener('click', toggleMenu);

    // Close menu when a navigation link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (primaryNav.getAttribute('data-visible') === 'true') {
                toggleMenu();
            }
        });
    });


    /* --------------------------------------------------------------------------
       3. Hero Slider Logic
       -------------------------------------------------------------------------- */
    const slides = document.querySelectorAll('.slide');
    const prevBtn = document.getElementById('slider-prev-btn');
    const nextBtn = document.getElementById('slider-next-btn');
    const dotsContainer = document.getElementById('slider-dots-container');
    const dots = document.querySelectorAll('.slider-dot');
    
    let currentSlide = 0;
    const slideIntervalTime = 6000; // 6 seconds auto-slide
    let slideInterval;

    const showSlide = (index) => {
        // Remove active class from all slides and dots
        slides.forEach(slide => slide.classList.remove('active'));
        dots.forEach(dot => dot.classList.remove('active'));

        // Update current index with boundary checks
        currentSlide = (index + slides.length) % slides.length;

        // Add active class to new slide and dot
        slides[currentSlide].classList.add('active');
        if (dots[currentSlide]) {
            dots[currentSlide].classList.add('active');
        }
    };

    const nextSlide = () => {
        showSlide(currentSlide + 1);
    };

    const prevSlide = () => {
        showSlide(currentSlide - 1);
    };

    const startAutoplay = () => {
        clearInterval(slideInterval);
        slideInterval = setInterval(nextSlide, slideIntervalTime);
    };

    const resetAutoplay = () => {
        startAutoplay();
    };

    // Click event listeners for controls
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            nextSlide();
            resetAutoplay();
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            prevSlide();
            resetAutoplay();
        });
    }

    // Dot navigation
    if (dotsContainer) {
        dotsContainer.addEventListener('click', (e) => {
            const clickedDot = e.target.closest('.slider-dot');
            if (!clickedDot) return;
            
            const slideIndex = parseInt(clickedDot.getAttribute('data-slide'), 10);
            showSlide(slideIndex);
            resetAutoplay();
        });
    }

    // Touch events for mobile swiping
    let startX = 0;
    let endX = 0;
    const sliderElement = document.getElementById('hero-slider');

    if (sliderElement) {
        sliderElement.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
        }, { passive: true });

        sliderElement.addEventListener('touchend', (e) => {
            endX = e.changedTouches[0].clientX;
            handleSwipe();
        }, { passive: true });
    }

    const handleSwipe = () => {
        const threshold = 50; // swipe distance required
        if (startX - endX > threshold) {
            // Swipe Left -> Next Slide
            nextSlide();
            resetAutoplay();
        } else if (endX - startX > threshold) {
            // Swipe Right -> Prev Slide
            prevSlide();
            resetAutoplay();
        }
    };

    // Initialize Autoplay
    startAutoplay();


    /* --------------------------------------------------------------------------
       4. Active Navigation Indicator on Scroll
       -------------------------------------------------------------------------- */
    const sections = document.querySelectorAll('section, footer');
    
    const updateActiveNavLink = () => {
        let scrollPosition = window.scrollY + 200; // offset for nav bar

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');
            
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    };

    window.addEventListener('scroll', updateActiveNavLink);


    /* --------------------------------------------------------------------------
       5. Scroll Reveal Animations (Intersection Observer)
       -------------------------------------------------------------------------- */
    const revealElements = document.querySelectorAll('.scroll-reveal');
    
    // Stagger layout card elements delays
    const cardContainers = ['.focus-grid', '.courses-grid', '.services-grid'];
    cardContainers.forEach(containerSelector => {
        const container = document.querySelector(containerSelector);
        if (container) {
            const items = container.querySelectorAll('.scroll-reveal');
            items.forEach((item, index) => {
                item.style.transitionDelay = `${index * 0.1}s`;
            });
        }
    });

    const revealCallback = (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                // Once revealed, we don't need to observe it anymore
                observer.unobserve(entry.target);
            }
        });
    };

    const revealObserver = new IntersectionObserver(revealCallback, {
        root: null, // viewport
        threshold: 0.15, // trigger when 15% of the element is visible
        rootMargin: '0px 0px -50px 0px' // adjust bottom margin trigger
    });

    revealElements.forEach(el => revealObserver.observe(el));
});
