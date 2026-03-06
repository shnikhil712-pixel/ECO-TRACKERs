// Shared Navigation and Functionality Script
class EcoTrackerNavigation {
    constructor() {
        this.initializeElements();
        this.initializeEventListeners();
        this.initializePageSpecificFeatures();
        this.setActiveNavigation();
    }

    initializeElements() {
        // Navigation elements
        this.sidebarNav = document.getElementById('sidebarNav');
        this.sidebarToggle = document.getElementById('sidebarToggle');
        this.mobileSidebarToggle = document.getElementById('mobileSidebarToggle');
        this.navLinks = document.querySelectorAll('.nav-link');
        
        // Page specific elements
        this.currentPage = this.getCurrentPage();
    }

    initializeEventListeners() {
        // Sidebar toggle functionality
        if (this.mobileSidebarToggle && this.sidebarNav) {
            this.mobileSidebarToggle.addEventListener('click', () => {
                this.toggleSidebar();
            });
        }
        
        if (this.sidebarToggle && this.sidebarNav) {
            this.sidebarToggle.addEventListener('click', () => {
                this.closeSidebar();
            });
        }

        // Close sidebar when clicking outside
        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 1024 && 
                this.sidebarNav && 
                !this.sidebarNav.contains(e.target) && 
                this.mobileSidebarToggle && 
                !this.mobileSidebarToggle.contains(e.target)) {
                this.closeSidebar();
            }
        });

        // Navigation links
        this.navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                this.handleNavigation(e, link);
            });
        });

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.sidebarNav && this.sidebarNav.classList.contains('open')) {
                this.closeSidebar();
            }
        });

        // Window resize handling
        window.addEventListener('resize', () => {
            this.handleResize();
        });
    }

    initializePageSpecificFeatures() {
        switch(this.currentPage) {
            case 'calculator':
                this.initializeCalculatorFeatures();
                break;
            case 'dashboard':
                this.initializeDashboardFeatures();
                break;
            case 'tips':
                this.initializeTipsFeatures();
                break;
            case 'about':
                this.initializeAboutFeatures();
                break;
            case 'index':
                this.initializeHomePageFeatures();
                break;
        }
    }

    getCurrentPage() {
        const path = window.location.pathname;
        const filename = path.split('/').pop();
        return filename.replace('.html', '') || 'index';
    }

    setActiveNavigation() {
        // Remove active class from all links
        this.navLinks.forEach(link => {
            link.classList.remove('active');
        });

        // Add active class to current page link
        const currentLink = document.querySelector(`.nav-link[href="${this.currentPage}.html"]`);
        if (currentLink) {
            currentLink.classList.add('active');
        }
    }

    toggleSidebar() {
        if (this.sidebarNav) {
            this.sidebarNav.classList.toggle('open');
        }
    }

    closeSidebar() {
        if (this.sidebarNav) {
            this.sidebarNav.classList.remove('open');
        }
    }

    handleNavigation(e, link) {
        e.preventDefault();
        const href = link.getAttribute('href');
        
        // Add smooth transition effect
        document.body.style.opacity = '0.8';
        
        setTimeout(() => {
            window.location.href = href;
        }, 200);
    }

    handleResize() {
        if (window.innerWidth > 1024 && this.sidebarNav) {
            this.sidebarNav.classList.remove('open');
        }
    }

    // Calculator Page Features
    initializeCalculatorFeatures() {
        const form = document.getElementById('carbonForm');
        const resultsSection = document.getElementById('results');
        
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.calculateFootprint();
            });
        }

        // Real-time calculation updates
        const inputs = form ? form.querySelectorAll('input[type="number"], select') : [];
        inputs.forEach(input => {
            input.addEventListener('input', () => {
                this.updateRealTimeCalculation();
            });
        });
    }

    calculateFootprint() {
        const factors = this.getEmissionFactors();
        const monthlyFootprint = {
            transportation: 0,
            energy: 0,
            diet: 0,
            consumption: 0
        };

        // Transportation calculations
        const carMiles = parseFloat(document.getElementById('carMiles')?.value) || 0;
        const carType = document.getElementById('carType')?.value || 'gasoline';
        monthlyFootprint.transportation += carMiles * factors.transportation.car[carType] * 30;

        const publicTransportMiles = parseFloat(document.getElementById('publicTransport')?.value) || 0;
        const transportType = document.getElementById('transportType')?.value || 'bus';
        monthlyFootprint.transportation += publicTransportMiles * factors.transportation.publicTransport[transportType] * 30;

        const flights = parseFloat(document.getElementById('flights')?.value) || 0;
        const flightType = document.getElementById('flightType')?.value || 'short';
        monthlyFootprint.transportation += flights * factors.transportation.flights[flightType];

        // Home Energy calculations
        const electricity = parseFloat(document.getElementById('electricity')?.value) || 0;
        const energySource = document.getElementById('energySource')?.value || 'grid';
        monthlyFootprint.energy += electricity * factors.energy.electricity[energySource];

        const naturalGas = parseFloat(document.getElementById('naturalGas')?.value) || 0;
        monthlyFootprint.energy += naturalGas * factors.energy.naturalGas;

        const heatingOil = parseFloat(document.getElementById('heatingOil')?.value) || 0;
        monthlyFootprint.energy += heatingOil * factors.energy.heatingOil;

        // Diet calculations
        const dietType = document.querySelector('input[name="diet"]:checked')?.value || 'average';
        monthlyFootprint.diet += factors.diet[dietType] * 30;

        // Consumption calculations
        const shopping = parseFloat(document.getElementById('shopping')?.value) || 0;
        monthlyFootprint.consumption += shopping * factors.consumption.shopping;

        const services = parseFloat(document.getElementById('services')?.value) || 0;
        monthlyFootprint.consumption += services * factors.consumption.services;

        const waste = parseFloat(document.getElementById('waste')?.value) || 0;
        monthlyFootprint.consumption += waste * factors.consumption.waste * 4;

        const total = Object.values(monthlyFootprint).reduce((sum, value) => sum + value, 0);
        
        this.displayResults(total, monthlyFootprint);
        this.saveFootprintToHistory(total, monthlyFootprint);
    }

    displayResults(total, breakdown) {
        const resultsSection = document.getElementById('results');
        const totalFootprint = document.getElementById('totalFootprint');
        const transportPercent = document.getElementById('transportPercent');
        const energyPercent = document.getElementById('energyPercent');
        const dietPercent = document.getElementById('dietPercent');
        const consumptionPercent = document.getElementById('consumptionPercent');

        if (resultsSection) {
            resultsSection.style.display = 'block';
            
            // Animate total number
            this.animateNumber(totalFootprint, 0, total, 1500);
            
            // Update percentages
            if (transportPercent) transportPercent.textContent = ((breakdown.transportation / total) * 100).toFixed(1);
            if (energyPercent) energyPercent.textContent = ((breakdown.energy / total) * 100).toFixed(1);
            if (dietPercent) dietPercent.textContent = ((breakdown.diet / total) * 100).toFixed(1);
            if (consumptionPercent) consumptionPercent.textContent = ((breakdown.consumption / total) * 100).toFixed(1);
            
            // Scroll to results
            setTimeout(() => {
                resultsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }, 100);
        }
    }

    updateRealTimeCalculation() {
        // Add real-time calculation feedback
        const form = document.getElementById('carbonForm');
        if (form) {
            form.classList.add('calculating');
            clearTimeout(this.realtimeTimeout);
            this.realtimeTimeout = setTimeout(() => {
                form.classList.remove('calculating');
            }, 500);
        }
    }

    // Dashboard Page Features
    initializeDashboardFeatures() {
        this.initializeCharts();
        this.loadDashboardData();
        this.initializeAchievements();
        this.initializeGoals();
    }

    initializeCharts() {
        // Initialize trend chart
        const trendCtx = document.getElementById('trendChart');
        if (trendCtx) {
            this.trendChart = new Chart(trendCtx, {
                type: 'line',
                data: {
                    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                    datasets: [{
                        label: 'Monthly Carbon Footprint (kg CO₂)',
                        data: [450, 420, 380, 350, 320, 290],
                        borderColor: '#10b981',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        borderWidth: 3,
                        tension: 0.4,
                        fill: true
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: true,
                            position: 'top'
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            title: {
                                display: true,
                                text: 'kg CO₂'
                            }
                        }
                    }
                }
            });
        }

        // Initialize pie chart
        const pieCtx = document.getElementById('pieChart');
        if (pieCtx) {
            this.pieChart = new Chart(pieCtx, {
                type: 'doughnut',
                data: {
                    labels: ['Transportation', 'Home Energy', 'Diet', 'Consumption'],
                    datasets: [{
                        data: [30, 25, 20, 25],
                        backgroundColor: ['#3b82f6', '#f59e0b', '#10b981', '#8b5cf6']
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom'
                        }
                    }
                }
            });
        }

        // Initialize category trend chart
        const categoryTrendCtx = document.getElementById('categoryTrendChart');
        if (categoryTrendCtx) {
            this.categoryTrendChart = new Chart(categoryTrendCtx, {
                type: 'line',
                data: {
                    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                    datasets: [
                        {
                            label: 'Transportation',
                            data: [135, 126, 114, 105, 96, 87],
                            borderColor: '#3b82f6',
                            backgroundColor: 'rgba(59, 130, 246, 0.1)'
                        },
                        {
                            label: 'Home Energy',
                            data: [112, 105, 95, 87, 80, 72],
                            borderColor: '#f59e0b',
                            backgroundColor: 'rgba(245, 158, 11, 0.1)'
                        },
                        {
                            label: 'Diet',
                            data: [90, 84, 76, 70, 64, 58],
                            borderColor: '#10b981',
                            backgroundColor: 'rgba(16, 185, 129, 0.1)'
                        },
                        {
                            label: 'Consumption',
                            data: [112, 105, 95, 87, 80, 72],
                            borderColor: '#8b5cf6',
                            backgroundColor: 'rgba(139, 92, 246, 0.1)'
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'top'
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            title: {
                                display: true,
                                text: 'kg CO₂'
                            }
                        }
                    }
                }
            });
        }
    }

    loadDashboardData() {
        // Load saved data and update charts
        const footprintHistory = this.getFootprintHistory();
        if (footprintHistory.length > 0) {
            this.updateChartsWithData(footprintHistory);
        }
    }

    updateChartsWithData(history) {
        // Update charts with historical data
        if (this.trendChart && history.length > 0) {
            const labels = history.slice(-6).map(entry => 
                new Date(entry.date).toLocaleDateString('en-US', { month: 'short' })
            );
            const data = history.slice(-6).map(entry => entry.total);
            
            this.trendChart.data.labels = labels;
            this.trendChart.data.datasets[0].data = data;
            this.trendChart.update();
        }
    }

    initializeAchievements() {
        const achievements = [
            { id: 'achievement1', condition: () => this.getFootprintHistory().length >= 1 },
            { id: 'achievement2', condition: () => this.getFootprintHistory().length >= 30 },
            { id: 'achievement3', condition: () => this.getReductionPercentage() >= 20 }
        ];

        achievements.forEach(achievement => {
            const element = document.getElementById(achievement.id);
            if (element && achievement.condition()) {
                element.classList.add('unlocked');
            }
        });
    }

    initializeGoals() {
        const history = this.getFootprintHistory();
        if (history.length < 2) return;

        const initial = history[0].total;
        const current = history[history.length - 1].total;
        const reduction = ((initial - current) / initial) * 100;

        const goalProgress = document.getElementById('goalProgress');
        const goalPercent = document.getElementById('goalPercent');

        if (goalProgress && goalPercent) {
            const progress = Math.min(reduction / 20 * 100, 100); // 20% reduction goal
            goalProgress.style.width = `${progress}%`;
            goalPercent.textContent = `${reduction.toFixed(1)}%`;
        }
    }

    // Tips Page Features
    initializeTipsFeatures() {
        this.initializeTipCards();
        this.initializeActionButtons();
    }

    initializeTipCards() {
        const tipCards = document.querySelectorAll('.tip-card');
        tipCards.forEach((card, index) => {
            // Add staggered animation
            setTimeout(() => {
                card.style.opacity = '0';
                card.style.transform = 'translateY(20px)';
                card.style.transition = 'all 0.5s ease';
                
                setTimeout(() => {
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0)';
                }, 100);
            }, index * 100);
        });
    }

    initializeActionButtons() {
        const actionButtons = document.querySelectorAll('.action-btn');
        actionButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                this.handleActionClick(e, button);
            });
        });
    }

    handleActionClick(e, button) {
        // Add ripple effect
        const ripple = document.createElement('span');
        ripple.classList.add('ripple');
        button.appendChild(ripple);

        const rect = button.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
        ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';

        setTimeout(() => {
            ripple.remove();
        }, 600);
    }

    // About Page Features
    initializeAboutFeatures() {
        this.initializeStatsAnimation();
        this.initializeChartBars();
        this.initializeCTAButtons();
    }

    initializeStatsAnimation() {
        const statNumbers = document.querySelectorAll('.stat-number');
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const target = entry.target;
                    const finalValue = parseInt(target.textContent.replace(/[^0-9]/g, ''));
                    this.animateNumber(target, 0, finalValue, 2000);
                    observer.unobserve(target);
                }
            });
        });

        statNumbers.forEach(stat => observer.observe(stat));
    }

    initializeChartBars() {
        const chartFills = document.querySelectorAll('.chart-fill');
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const fill = entry.target;
                    const targetWidth = fill.style.width;
                    fill.style.width = '0%';
                    setTimeout(() => {
                        fill.style.width = targetWidth;
                    }, 100);
                    observer.unobserve(fill);
                }
            });
        });

        chartFills.forEach(fill => observer.observe(fill));
    }

    initializeCTAButtons() {
        const ctaButtons = document.querySelectorAll('.cta-btn');
        ctaButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                this.handleActionClick(e, button);
            });
        });
    }

    // Home Page Features
    initializeHomePageFeatures() {
        this.initializeQuickCalculator();
        this.initializeHeroStats();
        this.initializeFunctionsMenu();
    }

    initializeQuickCalculator() {
        const quickCalculatorBtn = document.getElementById('quickCalculatorBtn');
        const quickCalculatorModal = document.getElementById('quickCalculatorModal');
        const modalClose = document.getElementById('modalClose');
        const modalOverlay = document.getElementById('modalOverlay');
        const quickCarbonForm = document.getElementById('quickCarbonForm');
        
        if (quickCalculatorBtn && quickCalculatorModal) {
            quickCalculatorBtn.addEventListener('click', () => {
                this.openQuickCalculator();
            });
            
            const closeModal = () => {
                this.closeQuickCalculator();
            };
            
            modalClose.addEventListener('click', closeModal);
            modalOverlay.addEventListener('click', closeModal);
            
            if (quickCarbonForm) {
                quickCarbonForm.addEventListener('submit', (e) => {
                    e.preventDefault();
                    this.calculateQuickFootprint();
                });
            }
        }
    }

    openQuickCalculator() {
        const modal = document.getElementById('quickCalculatorModal');
        if (modal) {
            modal.classList.add('show');
            document.body.style.overflow = 'hidden';
        }
    }

    closeQuickCalculator() {
        const modal = document.getElementById('quickCalculatorModal');
        if (modal) {
            modal.classList.remove('show');
            document.body.style.overflow = '';
        }
    }

    calculateQuickFootprint() {
        // Implementation for quick calculator
        const factors = this.getEmissionFactors();
        // ... similar to calculateFootprint but for quick form
        this.displayQuickResults(total, breakdown);
    }

    displayQuickResults(total, breakdown) {
        const quickResults = document.getElementById('quickResults');
        if (quickResults) {
            quickResults.style.display = 'block';
            // Animate and display results
        }
    }

    initializeHeroStats() {
        const stats = document.querySelectorAll('.stat-number');
        stats.forEach((stat, index) => {
            setTimeout(() => {
                const finalValue = parseInt(stat.textContent.replace(/[^0-9]/g, ''));
                this.animateNumber(stat, 0, finalValue, 1500);
            }, index * 200);
        });
    }

    initializeFunctionsMenu() {
        const functionsToggle = document.getElementById('functionsToggle');
        const functionsDropdown = document.getElementById('functionsDropdown');
        
        if (functionsToggle && functionsDropdown) {
            functionsToggle.addEventListener('click', () => {
                functionsToggle.classList.toggle('active');
                functionsDropdown.classList.toggle('show');
            });

            document.addEventListener('click', (e) => {
                if (!functionsToggle.contains(e.target) && !functionsDropdown.contains(e.target)) {
                    functionsToggle.classList.remove('active');
                    functionsDropdown.classList.remove('show');
                }
            });
        }
    }

    // Utility Functions
    getEmissionFactors() {
        return {
            transportation: {
                car: { gasoline: 0.404, hybrid: 0.272, electric: 0.054 },
                publicTransport: { bus: 0.089, train: 0.041, subway: 0.037 },
                flights: { short: 90, medium: 250, long: 1150 }
            },
            energy: {
                electricity: { grid: 0.4, renewable: 0.02, coal: 0.9 },
                naturalGas: 5.3,
                heatingOil: 10.2
            },
            diet: { meatHeavy: 7.2, average: 5.0, vegetarian: 3.5, vegan: 2.5 },
            consumption: { shopping: 0.06, services: 0.04, waste: 0.8 }
        };
    }

    getFootprintHistory() {
        const history = localStorage.getItem('footprintHistory');
        return history ? JSON.parse(history) : [];
    }

    saveFootprintToHistory(total, breakdown) {
        const history = this.getFootprintHistory();
        history.push({
            date: new Date().toISOString(),
            total: total,
            breakdown: breakdown
        });
        
        // Keep only last 365 days
        const oneYearAgo = new Date();
        oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
        const filteredHistory = history.filter(entry => new Date(entry.date) > oneYearAgo);
        
        localStorage.setItem('footprintHistory', JSON.stringify(filteredHistory));
    }

    getReductionPercentage() {
        const history = this.getFootprintHistory();
        if (history.length < 2) return 0;
        
        const initial = history[0].total;
        const current = history[history.length - 1].total;
        return ((initial - current) / initial) * 100;
    }

    animateNumber(element, start, end, duration) {
        const startTime = performance.now();
        
        const updateNumber = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            const currentValue = Math.floor(start + (end - start) * progress);
            element.textContent = currentValue.toLocaleString();
            
            if (progress < 1) {
                requestAnimationFrame(updateNumber);
            }
        };
        
        requestAnimationFrame(updateNumber);
    }
}

// Initialize navigation when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new EcoTrackerNavigation();
});

// Add ripple effect styles
const style = document.createElement('style');
style.textContent = `
    .ripple {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.6);
        transform: scale(0);
        animation: ripple 0.6s linear;
        pointer-events: none;
    }
    
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
    
    .calculating {
        border-color: var(--primary-color) !important;
        box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1) !important;
    }
    
    .achievement.unlocked {
        background: linear-gradient(135deg, var(--primary-color), var(--primary-light));
        color: white;
        transform: scale(1.05);
    }
`;
document.head.appendChild(style);
