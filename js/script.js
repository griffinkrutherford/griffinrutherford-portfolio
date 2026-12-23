document.addEventListener('DOMContentLoaded', function() {
    // Intersection Observer for scroll animations
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const target = entry.target;
          target.style.opacity = 1;
          target.style.transform = 'translateY(0)';
          observer.unobserve(target);
          // Then give hover and press effects back to the stylesheet.
          setTimeout(() => {
            target.style.removeProperty('transition');
            target.style.removeProperty('transform');
            target.style.removeProperty('opacity');
          }, 500);
        }
      });
    });
  
    // Apply initial animation styles and observe elements
    const animatedElements = document.querySelectorAll('.experience-item, .ig-post, .show-more-btn');
    animatedElements.forEach(el => {
      el.style.opacity = 0;
      el.style.transform = 'translateY(20px)';
      el.style.transition = 'all 0.4s ease-out';
      observer.observe(el);
    });
  
    // Consolidated "Show More" functionality for collapsible sections:
    document.querySelectorAll('.collapsible').forEach(collapsible => {
      const content = collapsible.querySelector('.collapsible-content');
      const button = collapsible.querySelector('.show-more-btn');
      if (!content || !button) return;
      
      // Convert 30em to pixels (using the root font size)
      const rootFontSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
      const threshold = 20 * rootFontSize; // 30em in pixels
    
      // If the content's scrollHeight is less than or equal to 20em, hide the button.
      if (content.scrollHeight <= threshold) {
        button.style.display = 'none';
      } else {
        button.style.display = 'block';
      }
    
      button.addEventListener('click', () => {
        collapsible.classList.toggle('expanded');
        button.textContent = collapsible.classList.contains('expanded')
          ? 'Show Less ↑'
          : 'Show More ↓';
      });
    });
    
  
    // Scroll arrow functionality: Scroll smoothly to the content section
    const scrollArrow = document.querySelector('.scroll-arrow');
    const contentSection = document.querySelector('.content-section');
    if (scrollArrow && contentSection) {
      scrollArrow.addEventListener('click', function() {
        contentSection.scrollIntoView({ behavior: 'smooth' });
      });
    } else {
      console.error('Scroll arrow or content section not found.');
    }

  });
  
  // 90s Mode Toggle Functionality
  document.addEventListener('DOMContentLoaded', function() {
    const ninetiesToggle = document.getElementById('nineties-toggle');
    
    if (ninetiesToggle) {
      ninetiesToggle.addEventListener('click', function() {
        // Redirect to 90s page (resolve relative to legacy subpage too)
        const base = window.location.pathname.includes('/legacy/') ? '../' : '';
        window.location.href = base + '90s.html';
      });
    }
  });

  document.addEventListener('DOMContentLoaded', function() {
    const quickLinksMenu = document.querySelector('.quick-links-menu');
    const quickLinksButton = document.querySelector('.quick-links-button');
    const quickLinksNav = document.querySelector('.quick-links-nav');
    
    if (quickLinksButton && quickLinksMenu && quickLinksNav) {
      quickLinksButton.addEventListener('click', (e) => {
        e.stopPropagation();
        quickLinksMenu.classList.toggle('active');
      });
      
      // Close menu when clicking outside
      document.addEventListener('click', (e) => {
        if (!quickLinksMenu.contains(e.target)) {
          quickLinksMenu.classList.remove('active');
        }
      });
      
      // Close menu when clicking on a link
      const navLinks = quickLinksNav.querySelectorAll('a[href^="#"]');
      navLinks.forEach(link => {
        link.addEventListener('click', () => {
          // A mobile parent expands its submenu; keep the containing menu open.
          if (window.innerWidth <= 768 && link.parentElement.classList.contains('has-submenu')) return;
          quickLinksMenu.classList.remove('active');
        });
      });

      // Handle submenu toggle on mobile
      const submenuParent = quickLinksNav.querySelector('.has-submenu');
      if (submenuParent) {
        const parentLink = submenuParent.querySelector(':scope > a');
        parentLink.addEventListener('click', (e) => {
          // Only prevent default and toggle on mobile/tablet
          if (window.innerWidth <= 768) {
            e.preventDefault();
            submenuParent.classList.toggle('active');
          }
        });
      }
    }

  });

  function initThemePicker() {
    const themePickerMenu = document.querySelector('.theme-picker-menu');
    const themePickerButton = document.querySelector('.theme-picker-button');
    const primaryColorInput = document.getElementById('primary-color');
    const secondaryColorInput = document.getElementById('secondary-color');
    const resetThemeBtn = document.querySelector('.reset-theme-btn');
    const randomThemeBtn = document.querySelector('.random-theme-btn');
    const rainbowThemeBtn = document.querySelector('.rainbow-theme-btn');
    const zenThemeBtn = document.querySelector('.zen-theme-btn');

    if (!themePickerButton || !themePickerMenu || !primaryColorInput || !secondaryColorInput || !resetThemeBtn || !randomThemeBtn || !rainbowThemeBtn) {
      return;
    }

    if (themePickerMenu.dataset.themePickerInit === 'true') {
      return;
    }
    themePickerMenu.dataset.themePickerInit = 'true';

    let rainbowInterval = null;
    let rainbowHue = 0;

    const setExpanded = (isOpen) => {
      themePickerButton.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    };

    // Toggle theme picker panel
    themePickerButton.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const isOpen = themePickerMenu.classList.toggle('active');
      setExpanded(isOpen);
    });

    // Close theme picker when clicking outside
    document.addEventListener('click', (e) => {
      if (!themePickerMenu.contains(e.target)) {
        themePickerMenu.classList.remove('active');
        setExpanded(false);
      }
    });

    // Load saved colors from localStorage. Where storage is blocked, the page simply forgets them.
    const kept = key => { try { return localStorage.getItem(key); } catch (error) { return null; } };
    const keep = (key, value) => { try { localStorage.setItem(key, value); } catch (error) { /* storage is blocked */ } };
    const savedPrimaryColor = kept('primaryColor') || '#6C1AFF';
    const savedSecondaryColor = kept('secondaryColor') || '#FF1A4D';

    primaryColorInput.value = savedPrimaryColor;
    secondaryColorInput.value = savedSecondaryColor;

    // Apply saved colors
    applyThemeColors(savedPrimaryColor, savedSecondaryColor, kept('zenTheme') === 'on');

    // Primary color change handler
    primaryColorInput.addEventListener('input', (e) => {
      stopRainbowMode();
      const primaryColor = e.target.value;
      const secondaryColor = secondaryColorInput.value;
      applyThemeColors(primaryColor, secondaryColor);
      keep('primaryColor', primaryColor);
    });

    // Secondary color change handler
    secondaryColorInput.addEventListener('input', (e) => {
      stopRainbowMode();
      const primaryColor = primaryColorInput.value;
      const secondaryColor = e.target.value;
      applyThemeColors(primaryColor, secondaryColor);
      keep('secondaryColor', secondaryColor);
    });

    // Reset to default colors
    resetThemeBtn.addEventListener('click', () => {
      stopRainbowMode();
      const defaultPrimary = '#6C1AFF';
      const defaultSecondary = '#FF1A4D';
      primaryColorInput.value = defaultPrimary;
      secondaryColorInput.value = defaultSecondary;
      applyThemeColors(defaultPrimary, defaultSecondary);
      keep('primaryColor', defaultPrimary);
      keep('secondaryColor', defaultSecondary);
    });

    // Random colors
    randomThemeBtn.addEventListener('click', () => {
      stopRainbowMode();
      const randomPrimary = generateRandomColor();
      const randomSecondary = generateRandomColor();
      primaryColorInput.value = randomPrimary;
      secondaryColorInput.value = randomSecondary;
      applyThemeColors(randomPrimary, randomSecondary);
      keep('primaryColor', randomPrimary);
      keep('secondaryColor', randomSecondary);
    });

    // Zen: calm colours and a still garden instead of the moving map. Choosing any other colours leaves it.
    zenThemeBtn?.addEventListener('click', () => {
      stopRainbowMode();
      const [zenPrimary, zenSecondary] = ['#2F7F73', '#A8895B'];
      primaryColorInput.value = zenPrimary;
      secondaryColorInput.value = zenSecondary;
      applyThemeColors(zenPrimary, zenSecondary, true);
      keep('primaryColor', zenPrimary);
      keep('secondaryColor', zenSecondary);
    });

    // Rainbow mode
    rainbowThemeBtn.addEventListener('click', () => {
      if (rainbowInterval) {
        stopRainbowMode();
      } else {
        startRainbowMode();
      }
    });

    // Start rainbow mode
    function startRainbowMode() {
      rainbowThemeBtn.classList.add('active');
      rainbowHue = 0;
      rainbowInterval = setInterval(() => {
        rainbowHue = (rainbowHue + 1) % 360;
        const primaryColor = hslToHex(rainbowHue, 70, 55);
        const secondaryColor = hslToHex((rainbowHue + 180) % 360, 80, 55);
        primaryColorInput.value = primaryColor;
        secondaryColorInput.value = secondaryColor;
        applyThemeColors(primaryColor, secondaryColor);
      }, 50); // Update every 50ms for smooth animation
    }

    // Stop rainbow mode
    function stopRainbowMode() {
      if (rainbowInterval) {
        clearInterval(rainbowInterval);
        rainbowInterval = null;
        rainbowThemeBtn.classList.remove('active');
      }
    }

    // Function to apply theme colors
    function applyThemeColors(primaryColor, secondaryColor, zen = false) {
      const root = document.documentElement;
      if (zen !== (kept('zenTheme') === 'on')) keep('zenTheme', zen ? 'on' : 'off');
      zenThemeBtn?.setAttribute('aria-pressed', String(zen));

      // Set primary color (purple) and variations
      root.style.setProperty('--primary-purple', primaryColor);
      root.style.setProperty('--accent-purple', adjustColorBrightness(primaryColor, 40));

      // Set backgrounds as darker versions of primary color
      root.style.setProperty('--dark-bg', darkenColor(primaryColor, 0.85));
      root.style.setProperty('--content-bg', darkenColor(primaryColor, 0.75));

      // Set secondary color (red) and variations
      root.style.setProperty('--primary-red', secondaryColor);
      root.style.setProperty('--accent-red', adjustColorBrightness(secondaryColor, 40));

      // Set rgba versions for effects (shadows, backgrounds)
      const primaryRgb = hexToRgb(primaryColor);
      const secondaryRgb = hexToRgb(secondaryColor);

      root.style.setProperty('--primary-red-rgb', `${secondaryRgb.r}, ${secondaryRgb.g}, ${secondaryRgb.b}`);
      root.style.setProperty('--primary-purple-rgb', `${primaryRgb.r}, ${primaryRgb.g}, ${primaryRgb.b}`);

      // The homepage glass and the maze derive their own readable shades from these.
      window.dispatchEvent(new CustomEvent('portfolio:theme', { detail: { primary: primaryColor, secondary: secondaryColor, zen } }));
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initThemePicker();
    });
  } else {
    initThemePicker();
  }

    // Helper function to adjust color brightness
    function adjustColorBrightness(hex, amount) {
      // Remove # if present
      hex = hex.replace('#', '');

      // Convert to RGB
      let r = parseInt(hex.substr(0, 2), 16);
      let g = parseInt(hex.substr(2, 2), 16);
      let b = parseInt(hex.substr(4, 2), 16);

      // Adjust brightness
      r = Math.min(255, Math.max(0, r + amount));
      g = Math.min(255, Math.max(0, g + amount));
      b = Math.min(255, Math.max(0, b + amount));

      // Convert back to hex
      const newHex = '#' +
        r.toString(16).padStart(2, '0') +
        g.toString(16).padStart(2, '0') +
        b.toString(16).padStart(2, '0');

      return newHex;
    }

    // Helper function to darken a color by a percentage
    function darkenColor(hex, percentage) {
      // Remove # if present
      hex = hex.replace('#', '');

      // Convert to RGB
      let r = parseInt(hex.substr(0, 2), 16);
      let g = parseInt(hex.substr(2, 2), 16);
      let b = parseInt(hex.substr(4, 2), 16);

      // Darken by reducing RGB values
      r = Math.round(r * (1 - percentage));
      g = Math.round(g * (1 - percentage));
      b = Math.round(b * (1 - percentage));

      // Convert back to hex
      const newHex = '#' +
        r.toString(16).padStart(2, '0') +
        g.toString(16).padStart(2, '0') +
        b.toString(16).padStart(2, '0');

      return newHex;
    }

    // Generate a random color
    function generateRandomColor() {
      const hue = Math.floor(Math.random() * 360);
      const saturation = 60 + Math.floor(Math.random() * 30); // 60-90%
      const lightness = 45 + Math.floor(Math.random() * 20); // 45-65%
      return hslToHex(hue, saturation, lightness);
    }

    // Convert HSL to Hex
    function hslToHex(h, s, l) {
      s /= 100;
      l /= 100;

      const c = (1 - Math.abs(2 * l - 1)) * s;
      const x = c * (1 - Math.abs((h / 60) % 2 - 1));
      const m = l - c / 2;
      let r = 0, g = 0, b = 0;

      if (0 <= h && h < 60) {
        r = c; g = x; b = 0;
      } else if (60 <= h && h < 120) {
        r = x; g = c; b = 0;
      } else if (120 <= h && h < 180) {
        r = 0; g = c; b = x;
      } else if (180 <= h && h < 240) {
        r = 0; g = x; b = c;
      } else if (240 <= h && h < 300) {
        r = x; g = 0; b = c;
      } else if (300 <= h && h < 360) {
        r = c; g = 0; b = x;
      }

      r = Math.round((r + m) * 255);
      g = Math.round((g + m) * 255);
      b = Math.round((b + m) * 255);

      return '#' +
        r.toString(16).padStart(2, '0') +
        g.toString(16).padStart(2, '0') +
        b.toString(16).padStart(2, '0');
    }

    // Convert hex to RGB object
    function hexToRgb(hex) {
      hex = hex.replace('#', '');
      const r = parseInt(hex.substr(0, 2), 16);
      const g = parseInt(hex.substr(2, 2), 16);
      const b = parseInt(hex.substr(4, 2), 16);
      return { r, g, b };
    }
  
  // Konami Code Easter Egg
  const konamiCode = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let konamiProgress = 0;
  
  document.addEventListener('keydown', (e) => {
    if (e.key === konamiCode[konamiProgress]) {
      konamiProgress++;
      if (konamiProgress === konamiCode.length) {
        activateRainbowMode();
        konamiProgress = 0;
      }
    } else {
      konamiProgress = 0;
    }
  });
  
  function activateRainbowMode() {
    // Add rainbow hue animation to all elements
    const style = document.createElement('style');
    style.textContent = `
      @keyframes rainbowHue {
        0% { filter: hue-rotate(0deg); }
        100% { filter: hue-rotate(360deg); }
      }
      
      .rainbow-active * {
        animation: rainbowHue 5s linear infinite !important;
      }
    `;
    document.head.appendChild(style);
    
    // Apply rainbow effect to body
    document.body.classList.add('rainbow-active');
    
    // Show secret message
    const message = document.createElement('div');
    message.textContent = 'Easter Egg Found!';
    message.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      font-size: 3em;
      font-weight: bold;
      color: white;
      text-shadow: 2px 2px 4px rgba(0,0,0,0.8);
      z-index: 10000;
      pointer-events: none;
      background: rgba(0, 0, 0, 0.7);
      padding: 20px 40px;
      border-radius: 10px;
    `;
    
    document.body.appendChild(message);
    
    // Remove effects after 5 seconds
    setTimeout(() => {
      document.body.classList.remove('rainbow-active');
      message.remove();
      style.remove();
    }, 5000);
  }
