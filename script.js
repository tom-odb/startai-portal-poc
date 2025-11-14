// Global data storage
let timelineData = null;
let useCasesData = {};
let quarters = [];
let activeItem = null;

// Helper function to get quarter from date
function getQuarter(dateString) {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const quarter = Math.ceil(month / 3);
    return { year, quarter, id: `q${quarter}-${year}` };
}

// Helper function to format quarter label
function formatQuarterLabel(q) {
    return `Q${q.quarter} ${q.year}`;
}

// Helper function to format quarter description
function formatQuarterDesc(q) {
    const months = [
        ['Jan - Mar', 'Apr - Jun', 'Jul - Sep', 'Oct - Dec']
    ];
    return months[0][q.quarter - 1];
}

// Calculate quarters from use cases
function calculateQuarters(useCases) {
    const quarterSet = new Set();

    useCases.forEach(useCase => {
        const startQ = getQuarter(useCase.startDate);
        const endQ = getQuarter(useCase.endDate);

        // Add all quarters between start and end
        const startDate = new Date(useCase.startDate);
        const endDate = new Date(useCase.endDate);

        let currentDate = new Date(startDate);
        while (currentDate <= endDate) {
            const q = getQuarter(currentDate.toISOString().split('T')[0]);
            quarterSet.add(q.id);

            // Move to next quarter
            currentDate.setMonth(currentDate.getMonth() + 3);
        }
    });

    // Convert to array and sort chronologically
    const quarterArray = Array.from(quarterSet).map(id => {
        const [q, year] = id.split('-');
        const quarter = parseInt(q.substring(1));
        return {
            id,
            year: parseInt(year),
            quarter,
            label: `Q${quarter} ${year}`,
            description: formatQuarterDesc({ quarter })
        };
    });

    // Sort by year then quarter
    quarterArray.sort((a, b) => {
        if (a.year !== b.year) return a.year - b.year;
        return a.quarter - b.quarter;
    });

    return quarterArray;
}

// Calculate timeline bounds
function getTimelineBounds() {
    const allDates = timelineData.useCases.flatMap(uc => [
        new Date(uc.startDate),
        new Date(uc.endDate)
    ]);

    const minDate = new Date(Math.min(...allDates));
    const maxDate = new Date(Math.max(...allDates));

    return { minDate, maxDate };
}

// Convert date to timeline position (percentage) - aligned with quarters
function dateToPosition(dateString) {
    const date = new Date(dateString);
    const quarter = getQuarter(dateString);

    // Find which quarter this date belongs to
    const quarterIndex = quarters.findIndex(q => q.id === quarter.id);

    if (quarterIndex === -1) return 5; // Fallback to start

    // Calculate position based on quarter index (same as phase markers)
    const totalQuarters = quarters.length;
    const spacing = 85;
    const startOffset = 5;
    const position = startOffset + (quarterIndex * (spacing / (totalQuarters - 1)));

    return position;
}

// Initialize application
async function initializeApp() {
    try {
        // Load JSON data
        const response = await fetch('usecases.json');
        timelineData = await response.json();

        // Calculate quarters from use case dates
        quarters = calculateQuarters(timelineData.useCases);

        // Convert useCases array to object for backward compatibility
        timelineData.useCases.forEach(useCase => {
            useCasesData[useCase.id] = useCase;
        });

        // Generate timeline UI
        generateYearMarkers();
        generatePhaseMarkers();
        generateTimelineItems();

        // Initialize interactions
        positionTimelineItems();
        initializeTimeline();
        initializeBlade();
        initializeScrollIndicators();

        console.log('%c✨ Horizon Timeline', 'color: #667eea; font-size: 20px; font-weight: bold;');
        console.log('%cClick on use cases to explore details', 'color: #6b6b6b; font-size: 14px;');
    } catch (error) {
        console.error('Error loading timeline data:', error);
    }
}

// Generate year markers
function generateYearMarkers() {
    const yearMarkersContainer = document.getElementById('yearMarkers');
    const years = [...new Set(quarters.map(q => q.year))];

    years.forEach(year => {
        // Find the first quarter of this year
        const firstQuarterOfYear = quarters.find(q => q.year === year && q.quarter === 1);

        if (firstQuarterOfYear) {
            // Position year marker just before Q1 of that year
            const q1Index = quarters.findIndex(q => q.id === firstQuarterOfYear.id);
            const totalQuarters = quarters.length;
            const spacing = 85;
            const startOffset = 5;
            const position = startOffset + (q1Index * (spacing / (totalQuarters - 1))) - 2;

            const marker = document.createElement('div');
            marker.className = 'year-marker';
            marker.style.left = `${position}%`;
            marker.innerHTML = `
                <div class="year-line"></div>
                <span class="year-label">${year}</span>
            `;
            yearMarkersContainer.appendChild(marker);
        }
    });
}

// Generate phase markers (quarters)
function generatePhaseMarkers() {
    const phaseMarkersContainer = document.getElementById('phaseMarkers');
    const totalQuarters = quarters.length;

    quarters.forEach((quarter, index) => {
        const marker = document.createElement('div');
        marker.className = 'phase-marker';
        marker.setAttribute('data-phase', quarter.id);

        // Calculate position dynamically based on index
        const spacing = 85;
        const startOffset = 5;
        const position = startOffset + (index * (spacing / (totalQuarters - 1)));
        marker.style.left = `${position}%`;

        // Mark first quarter as active (current)
        const isActive = index === 0;

        marker.innerHTML = `
            <div class="marker-dot ${isActive ? 'active' : ''}"></div>
            <span class="marker-text-wrapper">
                <span class="marker-label">${quarter.label}</span>
                <span class="marker-desc">${quarter.description}</span>
            </span>
        `;
        phaseMarkersContainer.appendChild(marker);
    });
}

// Calculate phase indicators for a use case
function calculatePhaseIndicators(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const { minDate, maxDate } = getTimelineBounds();

    const totalDuration = maxDate - minDate;
    const useCaseDuration = end - start;
    const ratio = useCaseDuration / totalDuration;

    // Generate 3 dots representing duration
    const dots = [];
    for (let i = 0; i < 3; i++) {
        const threshold = (i + 1) / 4; // 0.25, 0.5, 0.75
        dots.push(ratio >= threshold);
    }

    return dots;
}

// Generate timeline items from JSON
function generateTimelineItems() {
    const container = document.getElementById('timelineItems');

    // Group use cases by their start quarter for staggering
    const quarterGroups = {};

    timelineData.useCases.forEach(useCase => {
        const quarter = getQuarter(useCase.startDate);
        if (!quarterGroups[quarter.id]) {
            quarterGroups[quarter.id] = [];
        }
        quarterGroups[quarter.id].push(useCase);
    });

    // Create items with horizontal stagger for same-quarter items
    timelineData.useCases.forEach(useCase => {
        const phaseIndicators = calculatePhaseIndicators(useCase.startDate, useCase.endDate);

        // Calculate base position based on start date
        const basePosition = dateToPosition(useCase.startDate);

        // Calculate horizontal offset if multiple items start in same quarter
        const quarter = getQuarter(useCase.startDate);
        const sameQuarterItems = quarterGroups[quarter.id];
        const indexInGroup = sameQuarterItems.findIndex(uc => uc.id === useCase.id);
        const horizontalOffset = indexInGroup * 3; // 3% offset per item

        const position = basePosition + horizontalOffset;

        const item = document.createElement('div');
        item.className = 'timeline-item';
        item.setAttribute('data-case', useCase.id);
        item.setAttribute('data-position', position);
        item.setAttribute('data-category', useCase.category);
        item.setAttribute('data-start-date', useCase.startDate);
        item.setAttribute('data-end-date', useCase.endDate);

        // Set left position directly
        item.style.left = `${position}%`;

        const phaseDots = phaseIndicators.map(active =>
            `<span class="phase-dot ${active ? 'active' : ''}"></span>`
        ).join('');

        item.innerHTML = `
            <div class="item-card">
                <div class="item-number">${useCase.number}</div>
                <div class="item-title">${useCase.title}</div>
                <div class="item-phase-indicator">
                    ${phaseDots}
                </div>
            </div>
            <div class="item-preview">
                <div class="preview-section">
                    <h4>Pijnpunten</h4>
                    <p class="preview-text">${useCase.pijnpunten}</p>
                </div>
                <div class="preview-section">
                    <h4>Oplossing</h4>
                    <p class="preview-text">${useCase.uitkomst}</p>
                </div>
                <button class="details-btn">Meer details →</button>
            </div>
        `;

        // Add animation
        item.style.opacity = '0';
        item.style.transform = 'translateY(20px)';
        item.style.transition = 'opacity 0.6s ease-out 0.2s, transform 0.6s ease-out 0.2s';

        container.appendChild(item);
    });
}

// Position timeline items to avoid overlaps
function positionTimelineItems() {
    const items = Array.from(document.querySelectorAll('.timeline-item'));
    const rowHeight = 240;
    const startY = 100;
    const cardWidthPx = 280;
    const minGapPx = 20;

    // Sort items by horizontal position
    items.sort((a, b) => {
        const posA = parseFloat(a.getAttribute('data-position'));
        const posB = parseFloat(b.getAttribute('data-position'));
        return posA - posB;
    });

    // Track occupied regions by row
    const rowOccupancy = {}; // rowIndex -> array of {left, right} in percentage

    items.forEach(item => {
        const position = parseFloat(item.getAttribute('data-position'));

        // Card occupies from its left position to left position + card width (in percentage)
        const cardWidthPercent = 20; // Approximate card width as percentage
        const itemLeft = position;
        const itemRight = position + cardWidthPercent;

        let rowIndex = 0;
        let placed = false;

        // Try each row starting from 0 (closest to axis)
        while (!placed) {
            // Initialize row if it doesn't exist
            if (!rowOccupancy[rowIndex]) {
                rowOccupancy[rowIndex] = [];
            }

            // Check if this item overlaps with any item in this row
            const hasOverlap = rowOccupancy[rowIndex].some(occupied => {
                // Overlap if itemRight > occupied.left AND itemLeft < occupied.right
                return itemRight > occupied.left && itemLeft < occupied.right;
            });

            if (!hasOverlap) {
                // Place the item in this row
                const proposedTop = startY + (rowIndex * rowHeight);
                item.style.top = `${proposedTop}px`;

                // Add to occupancy tracking
                rowOccupancy[rowIndex].push({
                    left: itemLeft,
                    right: itemRight
                });

                // Create connector
                const connectorHeight = proposedTop;
                const connector = document.createElement('div');
                connector.className = 'timeline-connector';
                connector.style.height = `${connectorHeight}px`;
                connector.style.left = `calc(${position}% + 20px)`;
                connector.style.top = '0px';

                item.dataset.connectorId = `connector-${item.dataset.case}`;
                connector.id = `connector-${item.dataset.case}`;

                const container = document.querySelector('.timeline-items');
                container.insertBefore(connector, container.firstChild);

                placed = true;
            } else {
                // Try next row
                rowIndex++;
            }
        }
    });

    // Calculate container height
    const maxRow = Math.max(...Object.keys(rowOccupancy).map(k => parseInt(k)));
    const maxTop = startY + (maxRow * rowHeight);
    const container = document.querySelector('.timeline-items');
    container.style.minHeight = `${maxTop + 400}px`;

    // Trigger animation
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    items.forEach(item => observer.observe(item));
}

// Initialize timeline interactions
function initializeTimeline() {
    const items = document.querySelectorAll('.timeline-item');

    items.forEach(item => {
        const card = item.querySelector('.item-card');
        const detailsBtn = item.querySelector('.details-btn');
        const caseId = item.getAttribute('data-case');
        const connectorId = item.dataset.connectorId;

        // Hover effects
        item.addEventListener('mouseenter', () => {
            const connector = document.getElementById(connectorId);
            if (connector) connector.classList.add('hover');
        });

        item.addEventListener('mouseleave', () => {
            const connector = document.getElementById(connectorId);
            if (connector) connector.classList.remove('hover');
        });

        // Click to expand preview
        card.addEventListener('click', (e) => {
            e.stopPropagation();
            togglePreview(item, caseId);
        });

        // Click details button to open blade
        if (detailsBtn) {
            detailsBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                openBlade(caseId);
            });
        }
    });

    // Close when clicking outside
    document.addEventListener('click', (e) => {
        if (activeItem && !e.target.closest('.timeline-item')) {
            activeItem.classList.remove('active');
            activeItem = null;
        }
    });
}

// Toggle preview expansion
function togglePreview(item, caseId) {
    const isActive = item.classList.contains('active');

    document.querySelectorAll('.timeline-item').forEach(i => {
        if (i !== item) i.classList.remove('active');
    });

    if (isActive) {
        item.classList.remove('active');
        activeItem = null;
    } else {
        item.classList.add('active');
        activeItem = item;

        setTimeout(() => {
            const timelineWrapper = document.querySelector('.timeline-wrapper');
            const itemCenterX = item.offsetLeft + (item.offsetWidth / 2);
            const itemCenterY = item.offsetTop + (item.offsetHeight / 2);
            const wrapperRect = timelineWrapper.getBoundingClientRect();

            const targetScrollLeft = itemCenterX - (wrapperRect.width / 2);
            const targetScrollTop = itemCenterY - (wrapperRect.height / 2);

            timelineWrapper.scrollTo({
                left: targetScrollLeft,
                top: targetScrollTop,
                behavior: 'smooth'
            });
        }, 100);
    }
}

// Initialize blade
function initializeBlade() {
    const blade = document.getElementById('detailBlade');
    const closeBtn = document.getElementById('bladeClose');

    closeBtn.addEventListener('click', closeBlade);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && blade.classList.contains('active')) {
            closeBlade();
        }
    });
}

// Open blade with use case details
function openBlade(caseId) {
    const blade = document.getElementById('detailBlade');
    const data = useCasesData[caseId];

    if (!data) return;

    // Populate blade content
    document.querySelector('.blade-number').textContent = data.number;
    document.querySelector('.blade-title').textContent = data.title;
    document.getElementById('bladePijnpunten').textContent = data.pijnpunten;
    document.getElementById('bladeUitkomst').textContent = data.uitkomst;
    document.getElementById('bladeProces').textContent = data.proces;
    document.getElementById('bladeKPI').textContent = data.kpi;

    // Populate timeline phases
    populateBladePhase('bladeNowList', data.now);
    populateBladePhase('bladeNextList', data.next);
    populateBladePhase('bladeLaterList', data.later);

    blade.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Close blade
function closeBlade() {
    const blade = document.getElementById('detailBlade');
    blade.classList.remove('active');
    document.body.style.overflow = '';
}

// Populate blade phase list
function populateBladePhase(elementId, items) {
    const list = document.getElementById(elementId);
    list.innerHTML = '';

    if (items.length === 0) {
        const li = document.createElement('li');
        li.textContent = 'Geen items gepland';
        li.classList.add('empty');
        list.appendChild(li);
    } else {
        items.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            list.appendChild(li);
        });
    }
}

// Initialize scroll indicators
function initializeScrollIndicators() {
    const wrapper = document.querySelector('.timeline-wrapper');
    const scrollLeft = document.getElementById('scrollLeft');
    const scrollRight = document.getElementById('scrollRight');
    const scrollTop = document.getElementById('scrollTop');
    const scrollBottom = document.getElementById('scrollBottom');

    function updateIndicators() {
        const scrollLeftPos = wrapper.scrollLeft;
        const scrollTopPos = wrapper.scrollTop;
        const maxScrollLeft = wrapper.scrollWidth - wrapper.clientWidth;
        const maxScrollTop = wrapper.scrollHeight - wrapper.clientHeight;

        if (scrollLeftPos > 50) {
            scrollLeft.classList.add('visible');
        } else {
            scrollLeft.classList.remove('visible');
        }

        if (scrollLeftPos < maxScrollLeft - 50) {
            scrollRight.classList.add('visible');
        } else {
            scrollRight.classList.remove('visible');
        }

        if (scrollTopPos > 50) {
            scrollTop.classList.add('visible');
        } else {
            scrollTop.classList.remove('visible');
        }

        if (scrollTopPos < maxScrollTop - 50) {
            scrollBottom.classList.add('visible');
        } else {
            scrollBottom.classList.remove('visible');
        }
    }

    wrapper.addEventListener('scroll', updateIndicators);
    updateIndicators();
    window.addEventListener('resize', updateIndicators);
}

// Start the application when DOM is ready
document.addEventListener('DOMContentLoaded', initializeApp);
