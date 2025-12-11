document.addEventListener('DOMContentLoaded', () => {

    /**
     * =================================================================
     * HERO TITLE SCRAMBLE EFFECT
     * =================================================================
     */
    const heroTitle = document.querySelector('.hero-title');

    if (heroTitle) {
        const originalLines = Array.from(heroTitle.querySelectorAll('.line'));
        const originalTextLine1 = originalLines[0] ? originalLines[0].textContent.trim() : '';
        const originalTextLine2 = originalLines[1] ? originalLines[1].textContent.trim() : '';
        
        const hoverText = heroTitle.dataset.textHover || "CREATIVE LAB";
        const [hoverTextLine1, hoverTextLine2] = hoverText.split(' ');

        const charset = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789*#@&";
        let animationFrameId = null;

        const setupText = (element, text) => {
            element.innerHTML = '';
            text.split('').forEach(char => {
                const span = document.createElement('span');
                span.className = 'char';
                span.textContent = char;
                element.appendChild(span);
            });
        };

        // Inizializza il testo originale
        setupText(originalLines[0], originalTextLine1);
        setupText(originalLines[1], originalTextLine2);

        const scramble = (chars, targetText) => {
            let frame = 0;
            const frameRate = 4; // ✅ Aumentato per rallentare l'effetto
            const scrambleCycles = 3; // ✅ Aumentato per un effetto più ricco

            const animate = () => {
                let allDone = true;
                chars.forEach((char, index) => {
                    const targetChar = targetText[index] || '';
                    const scrambleCount = char.dataset.scrambleCount || 0;

                    if (scrambleCount < scrambleCycles * frameRate) {
                        allDone = false;
                        if (frame % frameRate === 0) {
                            if (char.textContent !== ' ') {
                                char.textContent = charset[Math.floor(Math.random() * charset.length)];
                            }
                        }
                        char.dataset.scrambleCount = parseInt(scrambleCount) + 1;
                    } else {
                        char.textContent = targetChar;
                    }
                });

                if (!allDone) {
                    frame++;
                    animationFrameId = requestAnimationFrame(animate);
                }
            };
            
            animationFrameId = requestAnimationFrame(animate);
        };

        const resetScrambleCount = (chars) => {
            chars.forEach(char => char.dataset.scrambleCount = 0);
        };

        const handleMouseEnter = () => {
            if (animationFrameId) cancelAnimationFrame(animationFrameId);
            
            const chars1 = originalLines[0].querySelectorAll('.char');
            const chars2 = originalLines[1].querySelectorAll('.char');

            resetScrambleCount(chars1);
            resetScrambleCount(chars2);

            scramble(chars1, hoverTextLine1);
            scramble(chars2, hoverTextLine2);
        };

        const handleMouseLeave = () => {
            if (animationFrameId) cancelAnimationFrame(animationFrameId);

            const chars1 = originalLines[0].querySelectorAll('.char');
            const chars2 = originalLines[1].querySelectorAll('.char');

            resetScrambleCount(chars1);
            resetScrambleCount(chars2);

            scramble(chars1, originalTextLine1);
            scramble(chars2, originalTextLine2);
        };

        heroTitle.addEventListener('mouseenter', handleMouseEnter);
        heroTitle.addEventListener('mouseleave', handleMouseLeave);
    }

    /**
     * =================================================================
     * CURSORE PERSONALIZZATO
     * =================================================================
     */
    const cursor = document.querySelector('.cursor');

    // Controlla se il cursore esiste e se non siamo su un dispositivo touch
    if (cursor && !('ontouchstart' in window)) {
        
        // Imposta la posizione iniziale del cursore per centrarlo sul puntatore
        gsap.set(cursor, { xPercent: -50, yPercent: -50 });

        // Anima il cursore per seguire il mouse
        window.addEventListener('mousemove', e => {
            gsap.to(cursor, {
                duration: 0.3, // Durata dell'animazione per un effetto più fluido
                x: e.clientX,
                y: e.clientY,
                ease: 'power2.out' // Curva di easing per un movimento naturale
            });
        });

        // Aggiunge l'effetto "attivo" al passaggio del mouse su elementi interattivi
        const interactiveElements = document.querySelectorAll(
            'a, button, .project-item, input, textarea'
        );

        interactiveElements.forEach(el => {
            el.addEventListener('mouseenter', () => cursor.classList.add('active'));
            el.addEventListener('mouseleave', () => cursor.classList.remove('active'));
        });

    }

    /**
     * =================================================================
     * ✅ NUOVO: ANIMAZIONE BLOB FLUTTUANTI E INTERATTIVI
     * =================================================================
     */
    const blobs = gsap.utils.toArray('.blob');
    const heroSection = document.querySelector('.hero');

    if (blobs.length > 0 && heroSection) {
        const heroHeight = heroSection.offsetHeight;

        blobs.forEach((blob, index) => {
            const blobHeight = blob.offsetHeight;
            
            // Posizione finale casuale nella metà inferiore dello schermo
            const finalY = gsap.utils.random(heroHeight * 0.6, heroHeight - blobHeight);
            const finalX = gsap.utils.random(0, heroSection.offsetWidth - blob.offsetWidth);

            // 1. Animazione di caduta iniziale
            gsap.fromTo(blob, 
                { 
                    x: finalX, 
                    y: -blobHeight - 100, // Parte da sopra lo schermo
                    scale: gsap.utils.random(0.8, 1.1) 
                }, 
                {
                    y: finalY,
                    duration: gsap.utils.random(2, 3.5),
                    ease: 'bounce.out', // Effetto rimbalzo
                    delay: index * 0.1, // Cadono in sequenza
                    onComplete: () => {
                        // 2. Animazione "organica" dopo la caduta
                        gsap.to(blob, {
                            y: `+=${gsap.utils.random(-20, 20)}`, // Leggero movimento verticale
                            rotation: `+=${gsap.utils.random(-15, 15)}`, // Leggera rotazione
                            duration: gsap.utils.random(5, 10),
                            repeat: -1,
                            yoyo: true,
                            ease: 'sine.inOut'
                        });
                    }
                }
            );
        });

        // Effetto di repulsione al passaggio del mouse (invariato)
        const mouse = { x: 0, y: 0 };

        const handleMouseMove = (e) => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;

            blobs.forEach(blob => {
                const rect = blob.getBoundingClientRect();
                const blobCenterX = rect.left + rect.width / 2;
                const blobCenterY = rect.top + rect.height / 2;

                const distance = Math.sqrt(Math.pow(mouse.x - blobCenterX, 2) + Math.pow(mouse.y - blobCenterY, 2));

                // ✅ Aumentata la soglia e la forza di repulsione
                const repulsionThreshold = 250; 
                const maxPush = 200; 

                if (distance < repulsionThreshold) {
                    const angle = Math.atan2(mouse.y - blobCenterY, mouse.x - blobCenterX);
                    const pushForce = (1 - distance / repulsionThreshold) * maxPush;
                    
                    // ✅ NUOVO: Calcolo della deformazione "slime"
                    const stretchFactor = 1 + (pushForce / maxPush) * 0.4; // Allungamento massimo del 40%
                    const squashFactor = 1 - (pushForce / maxPush) * 0.3; // Schiacciamento massimo del 30%

                    // ✅ NUOVO: Logica per contenere i blob all'interno della hero section
                    const currentX = gsap.getProperty(blob, "x");
                    const currentY = gsap.getProperty(blob, "y");
                    
                    let targetX = currentX - Math.cos(angle) * pushForce;
                    let targetY = currentY - Math.sin(angle) * pushForce;

                    // Limita il movimento entro i confini della hero section
                    const heroRect = heroSection.getBoundingClientRect();
                    targetX = gsap.utils.clamp(0, heroRect.width - rect.width, targetX);
                    targetY = gsap.utils.clamp(0, heroRect.height - rect.height, targetY);

                    gsap.to(blob, {
                        x: targetX,
                        y: targetY,
                        // ✅ NUOVO: Animazione della scala e dello skew per l'effetto liquido
                        scaleX: squashFactor, // Applica comunque la deformazione
                        scaleY: stretchFactor, // Applica comunque la deformazione
                        skewX: `${-Math.cos(angle) * pushForce * 0.1}deg`,
                        // ✅ NUOVO: Durata più lunga e ease elastico per un ritorno morbido
                        duration: 1.2,
                        ease: 'elastic.out(1, 0.4)',
                        // Sovrascrive le animazioni precedenti per una reazione immediata
                        overwrite: true 
                    });
                }
            });
        };

        heroSection.addEventListener('mousemove', handleMouseMove);
    }

    /**
     * =================================================================
     * ✅ NUOVO: PROJECT STACK INTERACTION
     * =================================================================
     */
    const projectStack = document.querySelector('.project-stack');
    if (projectStack) {
        const projects = gsap.utils.toArray('.project-item');

        // Imposta le immagini di background dai data-attributes
        projects.forEach(project => {
            const bgImage = project.dataset.bgImage;
            const visual = project.querySelector('.project-visual');
            if (bgImage && visual) {
                visual.style.backgroundImage = `url(${bgImage})`;
            }
        });

        const handleProjectHover = (e) => {
            const hoveredProject = e.currentTarget;
            projects.forEach(project => {
                if (project === hoveredProject) {
                    project.classList.add('is-expanded');
                    project.classList.remove('is-shrunk');
                } else {
                    project.classList.add('is-shrunk');
                    project.classList.remove('is-expanded');
                }
            });
        };

        projects.forEach(project => project.addEventListener('mouseenter', handleProjectHover));
    }

    /**
     * =================================================================
     * ✅ NUOVO: LOGICA SPECIFICA PER PAGINA (es. Info/Matrix)
     * =================================================================
     */
    if (document.body.classList.contains('matrix-body-override')) {
        const nav = document.querySelector('nav');
        if (nav) nav.classList.add('matrix-nav-override');
    }

    /**
     * =================================================================
     * ✅ INNOVAZIONE: TRANSIZIONI DI PAGINA ANIMATE
     * =================================================================
     */

    const allLinks = document.querySelectorAll('a');

    allLinks.forEach(link => {
        const targetUrl = link.getAttribute('href');

        // Ignora i link esterni, le ancore e i link non validi
        if (!targetUrl || targetUrl.startsWith('#') || targetUrl.startsWith('http') || targetUrl.startsWith('mailto')) {
            return;
        }

        link.addEventListener('click', (e) => {
            e.preventDefault(); // Impedisce la navigazione immediata

            // Se si va alla pagina "Info", usa la transizione glitch
            if (targetUrl.includes('info.html')) {
                document.body.classList.add('is-glitching-out');
                setTimeout(() => { // Attende la fine dell'animazione glitch
                    window.location.href = targetUrl;
                }, 600); // Durata dell'animazione glitch
            } else {
                // Altrimenti, usa la transizione standard (fade-out)
                gsap.to('body', {
                    opacity: 0,
                    duration: 0.4,
                    ease: 'power2.in',
                    onComplete: () => {
                        window.location.href = targetUrl; // Naviga alla nuova pagina
                    }
                });
            }
        });
    });

    // Aggiunta di una classe per l'animazione glitch in uscita
    if (document.body.classList.contains('matrix-body-override')) {
        const style = document.createElement('style');
        style.innerHTML = `
            @keyframes glitchOut {
                0% { opacity: 1; transform: scale(1); }
                20% { opacity: 0.8; transform: translate(-5px, 5px) skewX(10deg); }
                40% { opacity: 1; transform: translate(5px, -5px) skewX(-10deg); }
                60% { opacity: 0.5; transform: scale(0.98); }
                100% { opacity: 0; transform: scale(1.1); }
            }
            .is-glitching-out {
                animation: glitchOut 0.6s forwards;
            }
        `;
        document.head.appendChild(style);
    }
});