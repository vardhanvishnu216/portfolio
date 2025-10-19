window.addEventListener('DOMContentLoaded', setup);

function setup() {
    const header = document.querySelector('header');

    // ===== No Outline Unless Tabbing =====
    document.body.addEventListener('keyup', function (e) {
        if (e.key === 'Tab') {
            document.documentElement.classList.remove('no-focus-outline');
        }
    });

    // ===== Homepage Slideshow =====
    async function startSlideshow() {
        try {
            const response = await fetch("/img/slideshow/list");
            const images = await response.json();
            const welcomeImage = document.querySelector(".welcome-image");
            let current = 0;

            // Preload images
            images.forEach(src => {
                const img = new Image();
                img.src = `img/slideshow/${src}`;
            });

            welcomeImage.style.backgroundImage = `url(img/slideshow/${images[current]})`;

            setInterval(() => {
                current = (current + 1) % images.length;
                welcomeImage.classList.add("fade-out");
                setTimeout(() => {
                    welcomeImage.style.backgroundImage = `url(img/slideshow/${images[current]})`;
                    welcomeImage.classList.remove("fade-out");
                }, 1000);
            }, 5000);
        } catch (err) {
            console.error("Error loading slideshow images:", err);
        }
    }
    startSlideshow();

    function expandImage(e) {
        e.stopPropagation(); // prevent bubbling
        const gridItem = e.currentTarget;
        const folder = gridItem.dataset.folder;
        const modal = gridItem.querySelector('.modal');
        const modalImage = modal.querySelector('.modal-image');
        let current = 0;
        let slideshowImages = [];

        modal.style.display = "block";
        header.style.display = "none";

        fetch(`/img/${folder}/list`)
            .then(res => res.json())
            .then(images => {
                if (!images.length) return;

                slideshowImages = images;
                modalImage.src = `img/${folder}/${slideshowImages[current]}`;
                modalImage.alt = `${folder} image`;

                modalImage.style.width = '90vw';
                modalImage.style.height = 'auto';
                modalImage.style.display = 'block';
                modalImage.style.margin = '0 auto';
                modalImage.style.transition = 'opacity 0.5s ease-in-out';

                const interval = setInterval(() => {
                    current = (current + 1) % slideshowImages.length;
                    modalImage.style.opacity = 0;
                    setTimeout(() => {
                        modalImage.src = `img/${folder}/${slideshowImages[current]}`;
                        modalImage.style.opacity = 1;
                    }, 500);
                }, 2000);

                modal.dataset.intervalId = interval;
            })
            .catch(err => console.error("Error loading slideshow images:", err));
    }

    // ===== Close Modal =====
    // Use event delegation to ensure dynamically created modals are covered
    document.body.addEventListener('click', (e) => {
        // If close button clicked
        if (e.target.classList.contains('close')) {
            const modal = e.target.closest('.modal');
            if (modal) {
                modal.style.display = 'none';
                header.style.display = 'flex';
                if (modal.dataset.intervalId) {
                    clearInterval(modal.dataset.intervalId);
                    delete modal.dataset.intervalId;
                }
            }
        }

        // If clicking outside modal image
        if (e.target.classList.contains('modal')) {
            const modal = e.target;
            modal.style.display = 'none';
            header.style.display = 'flex';
            if (modal.dataset.intervalId) {
                clearInterval(modal.dataset.intervalId);
                delete modal.dataset.intervalId;
            }
        }
    });

    // ===== Attach Modal Events =====
    document.querySelectorAll('.image-grid-item').forEach(item => {
        item.addEventListener('click', expandImage);
    });

    // Optional: close modal if clicking outside image
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            const modal = e.target;
            modal.style.display = 'none';
            header.style.display = 'flex';
            if (modal.dataset.intervalId) {
                clearInterval(modal.dataset.intervalId);
                delete modal.dataset.intervalId;
            }
        }
    });

    // ===== Mobile Navigation =====
    const nav = document.getElementById('nav');
    const burger = document.querySelector('.burger');

    function openCloseNav(e) {
        e.target.classList.toggle("change");
        nav.classList.toggle('show');
        nav.classList.toggle('notransition');
        header.classList.toggle('show');

        const lis = document.querySelectorAll('#nav li');
        let num = lis.length;
        let delay = 0.3;
        while (num > 0) {
            lis[lis.length - num].style.animationDelay = delay + 's';
            num--;
            delay += 0.3;
        }
    }
    burger.addEventListener('click', openCloseNav);

    function removeStyle() {
        nav.classList.remove('show');
        header.classList.remove('show');
        nav.classList.toggle('notransition');
        burger.classList.remove('change');
    }

    document.querySelectorAll('.nav-links').forEach(navLink => {
        navLink.addEventListener('click', () => {
            if (window.innerWidth < 850) removeStyle();
        });
    });

    // ===== Intersection Observers =====
    const appearOptions = { threshold: 0, rootMargin: '0px 0px -100px 0px' };

    const lineOnScroll = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) entry.target.classList.add('line');
            observer.unobserve(entry.target);
        });
    }, appearOptions);
    document.querySelectorAll('.pink-line').forEach(line => lineOnScroll.observe(line));

    const appearOnScroll = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) entry.target.classList.add('appear');
            observer.unobserve(entry.target);
        });
    }, appearOptions);
    document.querySelectorAll('.effect').forEach(effect => appearOnScroll.observe(effect));

    // ===== Desktop Nav Show/Hide =====
    const welcome = document.querySelector('.welcome');
    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) header.classList.add('show');
            else header.classList.remove('show');
        });
    });

    function checkSize() {
        if (window.innerWidth >= 850) {
            sectionObserver.observe(welcome);
        } else {
            sectionObserver.unobserve(welcome);
            nav.classList.remove('show');
        }
    }

    checkSize();
    window.addEventListener('resize', checkSize);
    window.addEventListener('resize', removeStyle);
}
