document.addEventListener('DOMContentLoaded', () => {
    // Elementos do DOM
    const menuToggle = document.getElementById('menu-toggle');
    const menu = document.querySelector('.menu');
    const floatingCart = document.getElementById('floating-cart');
    const orderPanel = document.getElementById('order-panel');
    const closePanel = document.getElementById('close-panel');
    const orderItems = document.getElementById('order-items');
    const cartCount = document.getElementById('cart-count');
    const orderTotal = document.getElementById('order-total');
    const checkoutBtn = document.getElementById('checkout-btn');
    const orderBtns = document.querySelectorAll('.order-btn');

    // Estado do carrinho
    let cart = [];
    
    // Menu móvel Toggle
    menuToggle.addEventListener('click', () => {
        menu.classList.toggle('active');
        menuToggle.innerHTML = menu.classList.contains('active') 
            ? '<i class="fas fa-times"></i>' 
            : '<i class="fas fa-bars"></i>';
    });

    // Scroll suave para os links do menu
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            menu.classList.remove('active');
            menuToggle.innerHTML = '<i class="fas fa-bars"></i>';
            
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });

    // Efeito de animação durante o scroll
    const fadeInElements = document.querySelectorAll('.menu-item, .section-title');
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const fadeInObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
                fadeInObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    fadeInElements.forEach(element => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(20px)';
        element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        fadeInObserver.observe(element);
    });

    // Classe para adicionar ao aparecer
    document.addEventListener('scroll', () => {
        fadeInElements.forEach(element => {
            if (isElementInViewport(element) && !element.classList.contains('fade-in')) {
                element.classList.add('fade-in');
                element.style.opacity = '1';
                element.style.transform = 'translateY(0)';
            }
        });
    });

    function isElementInViewport(el) {
        const rect = el.getBoundingClientRect();
        return (
            rect.top <= (window.innerHeight || document.documentElement.clientHeight) &&
            rect.bottom >= 0
        );
    }

    // Carrinho de compras
    floatingCart.addEventListener('click', () => {
        orderPanel.classList.add('active');
    });

    closePanel.addEventListener('click', () => {
        orderPanel.classList.remove('active');
    });

    // Adicionar ao carrinho
    orderBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const card = btn.closest('.card');
            const name = card.querySelector('h3').innerText;
            const price = parseFloat(card.querySelector('.price').innerText.replace('R$ ', '').replace(',', '.'));
            const imgSrc = card.querySelector('.card-image img').src;
            
            // Verificar se o item já está no carrinho
            const existingItem = cart.find(item => item.name === name);
            
            if (existingItem) {
                existingItem.quantity++;
            } else {
                cart.push({
                    id: Date.now(), // ID único para cada item
                    name,
                    price,
                    imgSrc,
                    quantity: 1
                });
            }
            
            updateCart();
            
            // Efeito de animação ao adicionar ao carrinho
            const cartAnimation = document.createElement('div');
            cartAnimation.classList.add('cart-animation');
            cartAnimation.style.backgroundImage = `url(${imgSrc})`;
            document.body.appendChild(cartAnimation);
            
            const cardRect = card.getBoundingClientRect();
            const cartRect = floatingCart.getBoundingClientRect();
            
            cartAnimation.style.top = `${cardRect.top + cardRect.height/2}px`;
            cartAnimation.style.left = `${cardRect.left + cardRect.width/2}px`;
            
            setTimeout(() => {
                cartAnimation.style.top = `${cartRect.top + cartRect.height/2}px`;
                cartAnimation.style.left = `${cartRect.left + cartRect.width/2}px`;
                cartAnimation.style.opacity = '0';
                cartAnimation.style.transform = 'scale(0.2)';
                
                setTimeout(() => {
                    document.body.removeChild(cartAnimation);
                }, 500);
                
                // Animação do botão do carrinho
                floatingCart.classList.add('cart-pulse');
                setTimeout(() => {
                    floatingCart.classList.remove('cart-pulse');
                }, 300);
                
            }, 10);
            
            // Abrir o painel do carrinho
            orderPanel.classList.add('active');
        });
    });

    // Atualizar o carrinho
    function updateCart() {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.innerText = totalItems;
        
        // Atualizar o painel do carrinho
        if (cart.length === 0) {
            orderItems.innerHTML = `
                <div class="empty-cart">
                    <i class="fas fa-shopping-cart"></i>
                    <p>Seu carrinho está vazio</p>
                </div>
            `;
        } else {
            let orderItemsHTML = '';
            cart.forEach(item => {
                orderItemsHTML += `
                    <div class="order-item" data-id="${item.id}">
                        <div class="item-details">
                            <div class="item-name">${item.name}</div>
                            <div class="item-price">R$ ${item.price.toFixed(2).replace('.', ',')}</div>
                        </div>
                        <div class="item-controls">
                            <div class="quantity-control">
                                <button class="quantity-btn minus" data-id="${item.id}">-</button>
                                <span class="item-quantity">${item.quantity}</span>
                                <button class="quantity-btn plus" data-id="${item.id}">+</button>
                            </div>
                            <button class="remove-item" data-id="${item.id}">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                `;
            });
            orderItems.innerHTML = orderItemsHTML;
            
            // Event listeners para controles de quantidade
            document.querySelectorAll('.quantity-btn.minus').forEach(btn => {
                btn.addEventListener('click', () => {
                    const id = parseInt(btn.getAttribute('data-id'));
                    const item = cart.find(item => item.id === id);
                    if (item.quantity > 1) {
                        item.quantity--;
                        updateCart();
                    } else {
                        removeFromCart(id);
                    }
                });
            });
            
            document.querySelectorAll('.quantity-btn.plus').forEach(btn => {
                btn.addEventListener('click', () => {
                    const id = parseInt(btn.getAttribute('data-id'));
                    const item = cart.find(item => item.id === id);
                    item.quantity++;
                    updateCart();
                });
            });
            
            document.querySelectorAll('.remove-item').forEach(btn => {
                btn.addEventListener('click', () => {
                    const id = parseInt(btn.getAttribute('data-id'));
                    removeFromCart(id);
                });
            });
        }
        
        // Atualizar o total
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        orderTotal.innerText = `R$ ${total.toFixed(2).replace('.', ',')}`;
    }
    
    // Remover item do carrinho
    function removeFromCart(id) {
        cart = cart.filter(item => item.id !== id);
        updateCart();
    }
    
    // Finalizar pedido
    checkoutBtn.addEventListener('click', () => {
        if (cart.length > 0) {
            alert('Pedido finalizado com sucesso! Em breve entraremos em contato para confirmar seu pedido.');
            cart = [];
            updateCart();
            orderPanel.classList.remove('active');
        } else {
            alert('Seu carrinho está vazio! Adicione itens antes de finalizar o pedido.');
        }
    });

    // Adicionar estilos para animação do carrinho
    const style = document.createElement('style');
    style.innerHTML = `
        .fade-in {
            opacity: 1 !important;
            transform: translateY(0) !important;
        }
        
        .cart-animation {
            position: fixed;
            width: 50px;
            height: 50px;
            background-size: cover;
            background-position: center;
            border-radius: 50%;
            z-index: 1001;
            transform: translate(-50%, -50%);
            transition: all 0.5s ease-in-out;
            box-shadow: 0 0 10px rgba(0, 0, 0, 0.3);
        }
        
        .cart-pulse {
            animation: pulse 0.3s ease-in-out;
        }
        
        @keyframes pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.2); }
            100% { transform: scale(1); }
        }
    `;
    document.head.appendChild(style);

    // Inicializar o carrinho
    updateCart();
});
