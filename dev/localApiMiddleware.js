function makeImg(bg, accent, label, sub) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
    <rect width="800" height="500" fill="${bg}"/>
    <circle cx="670" cy="110" r="120" fill="${accent}" opacity="0.22"/>
    <circle cx="130" cy="420" r="140" fill="${accent}" opacity="0.14"/>
    <rect x="48" y="340" width="704" height="112" rx="18" fill="#17283F" opacity="0.88"/>
    <text x="76" y="390" font-family="Inter, Arial, sans-serif" font-size="30" font-weight="700" fill="#F6F3EA">${label}</text>
    <text x="76" y="426" font-family="Inter, Arial, sans-serif" font-size="18" font-weight="500" fill="#D8EF79">${sub}</text>
  </svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
const futureIso = (hours) => new Date(Date.now() + hours * 3600 * 1000).toISOString();
const pastIso = (hours) => new Date(Date.now() - hours * 3600 * 1000).toISOString();
function createSeedStore() {
    const users = [
        {
            id: 'usr-cust-1',
            email: 'ananya@nearly.local',
            password: 'NearlyDemo#2026',
            displayName: 'Ananya Rao',
            role: 'CUSTOMER',
            status: 'ACTIVE',
            preferences: {
                categories: ['Restaurants & Cafes', 'Local Experiences'],
                notificationsEnabled: true,
                defaultArea: 'Indiranagar 100ft Rd',
            },
        },
        {
            id: 'usr-merch-1',
            email: 'roast@nearly.local',
            password: 'NearlyDemo#2026',
            displayName: 'Vikram Menon',
            role: 'MERCHANT_OWNER',
            status: 'ACTIVE',
            businessId: 'biz-copper-kettle',
        },
        {
            id: 'usr-admin-1',
            email: 'admin@nearly.local',
            password: 'NearlyDemo#2026',
            displayName: 'Meera Krishnan',
            role: 'ADMIN',
            status: 'ACTIVE',
        },
    ];
    const plans = [
        {
            planCode: 'SILVER',
            displayName: 'Silver',
            priceInr: 999,
            billingPeriod: 'MONTHLY',
            maxRadiusMeters: 1000,
            maxActiveOffers: 4,
            maxVideosPerMonth: 6,
            analyticsLevel: 'BASIC',
            branchLimit: 1,
            supportLevel: 'Standard',
            sponsoredEligible: false,
            active: true,
        },
        {
            planCode: 'GOLD',
            displayName: 'Gold',
            priceInr: 2499,
            billingPeriod: 'MONTHLY',
            maxRadiusMeters: 500,
            maxActiveOffers: 10,
            maxVideosPerMonth: 15,
            analyticsLevel: 'STANDARD',
            branchLimit: 3,
            supportLevel: 'Standard',
            sponsoredEligible: true,
            active: true,
        },
        {
            planCode: 'DIAMOND',
            displayName: 'Diamond',
            priceInr: 4999,
            billingPeriod: 'MONTHLY',
            maxRadiusMeters: 200,
            maxActiveOffers: 25,
            maxVideosPerMonth: 40,
            analyticsLevel: 'ADVANCED',
            branchLimit: 5,
            supportLevel: 'Priority',
            sponsoredEligible: true,
            active: true,
        },
        {
            planCode: 'PLATINUM',
            displayName: 'Platinum',
            priceInr: 9999,
            billingPeriod: 'MONTHLY',
            maxRadiusMeters: 3000,
            maxActiveOffers: 100,
            maxVideosPerMonth: 120,
            analyticsLevel: 'MULTI_BRANCH',
            branchLimit: 25,
            supportLevel: 'Dedicated account support',
            sponsoredEligible: true,
            active: true,
        },
    ];
    const businesses = [
        {
            id: 'biz-copper-kettle',
            ownerUserId: 'usr-merch-1',
            name: 'Copper Kettle Roasters',
            description: 'Single-estate Chikmagalur pour-overs, cold brew flights, and freshly baked sourdough tarts.',
            categories: ['Restaurants & Cafes'],
            verificationStatus: 'VERIFIED',
            status: 'ACTIVE',
            coverImageUrl: makeImg('#EDE4D3', '#FF725E', 'Copper Kettle Roasters', 'Indiranagar 100ft Rd'),
            rating: 4.8,
            reviewCount: 312,
            branches: [
                {
                    id: 'br-ck-1',
                    businessId: 'biz-copper-kettle',
                    name: 'Indiranagar Flagship',
                    address: '412 100 Feet Road, HAL 2nd Stage',
                    locality: 'Indiranagar',
                    city: 'Bengaluru',
                    coordinates: [77.6412, 12.9788],
                    openingHours: '07:30 AM - 10:30 PM',
                    isOpenNow: true,
                    distanceMeters: 280,
                    distanceLabel: '~300 m',
                    status: 'ACTIVE',
                },
            ],
            products: [
                {
                    id: 'prod-1',
                    businessId: 'biz-copper-kettle',
                    branchIds: ['br-ck-1'],
                    title: 'Estate Pour-Over Flight (3 origins)',
                    description: 'Guided tasting of washed, honey, and natural estate beans.',
                    price: 380,
                    currency: 'INR',
                    status: 'ACTIVE',
                },
                {
                    id: 'prod-2',
                    businessId: 'biz-copper-kettle',
                    branchIds: ['br-ck-1'],
                    title: 'Cardamom Morning Bun',
                    description: 'Laminated brioche baked every morning at 7:30 AM.',
                    price: 190,
                    currency: 'INR',
                    status: 'ACTIVE',
                },
            ],
            offers: [],
            videos: [],
        },
        {
            id: 'biz-terracotta-studio',
            ownerUserId: 'usr-merch-2',
            name: 'Clay & Kiln Pottery Studio',
            description: 'Drop-in wheel-throwing workshops, hand-glazed stoneware mugs, and weekend ceramic markets.',
            categories: ['Local Experiences', 'Retail & Fashion'],
            verificationStatus: 'VERIFIED',
            status: 'ACTIVE',
            coverImageUrl: makeImg('#DCE8E4', '#35A995', 'Clay & Kiln Studio', 'Pottery & Ceramics'),
            rating: 4.9,
            reviewCount: 184,
            branches: [
                {
                    id: 'br-ckiln-1',
                    businessId: 'biz-terracotta-studio',
                    name: '12th Main Studio',
                    address: '78 12th Main Road, Indiranagar',
                    locality: 'Indiranagar',
                    city: 'Bengaluru',
                    coordinates: [77.6381, 12.9742],
                    openingHours: '10:00 AM - 08:00 PM',
                    isOpenNow: true,
                    distanceMeters: 620,
                    distanceLabel: '~600 m',
                    status: 'ACTIVE',
                },
            ],
            products: [
                {
                    id: 'prod-3',
                    businessId: 'biz-terracotta-studio',
                    branchIds: ['br-ckiln-1'],
                    title: '90-min Wheel Throwing Session',
                    description: 'Includes clay, tools, and kiln firing for one piece.',
                    price: 1200,
                    currency: 'INR',
                    status: 'ACTIVE',
                },
            ],
            offers: [],
            videos: [],
        },
        {
            id: 'biz-blossom-books',
            ownerUserId: 'usr-merch-3',
            name: 'PageTurn Independent Books',
            description: 'Curated Indian fiction, art zines, stationary, and Sunday author reading circles.',
            categories: ['Retail & Fashion', 'Events'],
            verificationStatus: 'VERIFIED',
            status: 'ACTIVE',
            coverImageUrl: makeImg('#E8EDF3', '#17283F', 'PageTurn Independent Books', 'Books & Readings'),
            rating: 4.7,
            reviewCount: 418,
            branches: [
                {
                    id: 'br-pt-1',
                    businessId: 'biz-blossom-books',
                    name: 'Church Street Corner',
                    address: '19 Church Street, Shanthala Nagar',
                    locality: 'MG Road',
                    city: 'Bengaluru',
                    coordinates: [77.6061, 12.9752],
                    openingHours: '10:30 AM - 09:30 PM',
                    isOpenNow: true,
                    distanceMeters: 1450,
                    distanceLabel: '~1.5 km',
                    status: 'ACTIVE',
                },
            ],
            products: [],
            offers: [],
            videos: [],
        },
        {
            id: 'biz-botanical-walk',
            ownerUserId: 'usr-merch-4',
            name: 'Heritage Canopy Walks',
            description: 'Morning heritage tree walks, local architecture storytelling, and botanical sketching tours.',
            categories: ['Tourist Attractions', 'Local Experiences'],
            verificationStatus: 'VERIFIED',
            status: 'ACTIVE',
            coverImageUrl: makeImg('#E6EFE0', '#35A995', 'Heritage Canopy Walks', 'Guided Local Walks'),
            rating: 4.9,
            reviewCount: 96,
            branches: [
                {
                    id: 'br-hc-1',
                    businessId: 'biz-botanical-walk',
                    name: 'Cubbon North Gate Meeting Point',
                    address: 'Queen Statue Junction, Cubbon Park',
                    locality: 'MG Road',
                    city: 'Bengaluru',
                    coordinates: [77.5951, 12.9765],
                    openingHours: '06:30 AM - 11:30 AM',
                    isOpenNow: false,
                    distanceMeters: 2200,
                    distanceLabel: '~2.2 km',
                    status: 'ACTIVE',
                },
            ],
            products: [],
            offers: [],
            videos: [],
        },
        {
            id: 'biz-ayur-studio',
            ownerUserId: 'usr-merch-5',
            name: 'Prana Botanical Spa & Care',
            description: 'Quiet restorative head massages, herbal skin consultations, and refillable bath oils.',
            categories: ['Services & Wellness'],
            verificationStatus: 'VERIFIED',
            status: 'ACTIVE',
            coverImageUrl: makeImg('#F2E7DF', '#FF725E', 'Prana Botanical Spa', 'Wellness & Care'),
            rating: 4.6,
            reviewCount: 145,
            branches: [
                {
                    id: 'br-pr-1',
                    businessId: 'biz-ayur-studio',
                    name: 'Koramangala 4th Block',
                    address: '24 80 Feet Road, Koramangala',
                    locality: 'Koramangala',
                    city: 'Bengaluru',
                    coordinates: [77.6248, 12.9356],
                    openingHours: '09:30 AM - 08:30 PM',
                    isOpenNow: true,
                    distanceMeters: 1850,
                    distanceLabel: '~1.9 km',
                    status: 'ACTIVE',
                },
            ],
            products: [],
            offers: [],
            videos: [],
        },
    ];
    const offers = [
        {
            id: 'off-1',
            businessId: 'biz-copper-kettle',
            businessName: 'Copper Kettle Roasters',
            businessVerified: true,
            branchId: 'br-ck-1',
            branchLocality: 'Indiranagar',
            category: 'Restaurants & Cafes',
            title: '25% off weekday morning pour-over + bun combo',
            description: 'Enjoy any single-estate filter brew paired with a freshly baked cardamom morning bun.',
            discountType: 'PERCENTAGE',
            discountValue: 25,
            discountLabel: '25% OFF',
            terms: 'Valid Mon–Fri 7:30 AM to 11:30 AM. Dine-in or takeaway. One redemption per user.',
            startAt: pastIso(24),
            endAt: futureIso(18),
            status: 'PUBLISHED',
            redemptionMethod: 'QR_TOKEN',
            imageUrl: makeImg('#EFE3CF', '#FF725E', '25% OFF Morning Brew', 'Copper Kettle Roasters'),
            distanceMeters: 280,
            distanceLabel: '~300 m',
            rating: 4.8,
            isTrending: true,
            redeemedCount: 42,
        },
        {
            id: 'off-2',
            businessId: 'biz-terracotta-studio',
            businessName: 'Clay & Kiln Pottery Studio',
            businessVerified: true,
            branchId: 'br-ckiln-1',
            branchLocality: 'Indiranagar',
            category: 'Local Experiences',
            title: '₹300 off beginner wheel-throwing session',
            description: 'Reserve an afternoon pottery session with all clay, tools, and glaze firing included.',
            discountType: 'FLAT',
            discountValue: 300,
            discountLabel: '₹300 OFF',
            terms: 'Advance booking recommended. Valid for first-time studio visitors Tuesday–Sunday.',
            startAt: pastIso(48),
            endAt: futureIso(96),
            status: 'PUBLISHED',
            redemptionMethod: 'QR_TOKEN',
            imageUrl: makeImg('#DAE7E3', '#35A995', '₹300 OFF Pottery Class', 'Clay & Kiln Studio'),
            distanceMeters: 620,
            distanceLabel: '~600 m',
            rating: 4.9,
            sponsored: true,
            isTrending: true,
            redeemedCount: 28,
        },
        {
            id: 'off-3',
            businessId: 'biz-blossom-books',
            businessName: 'PageTurn Independent Books',
            businessVerified: true,
            branchId: 'br-pt-1',
            branchLocality: 'MG Road',
            category: 'Retail & Fashion',
            title: 'Buy 2 local zines, get 1 curated bookmark & 15% off fiction',
            description: 'Explore independent publishers and regional translations on Church Street.',
            discountType: 'PERCENTAGE',
            discountValue: 15,
            discountLabel: '15% OFF',
            terms: 'Valid on stocked paperbacks and indie zines. Excludes rare collector editions.',
            startAt: pastIso(12),
            endAt: futureIso(120),
            status: 'PUBLISHED',
            redemptionMethod: 'COUPON_CODE',
            couponCode: 'PAGETURN15',
            imageUrl: makeImg('#E2E8F0', '#17283F', '15% OFF Indie Reads', 'PageTurn Books'),
            distanceMeters: 1450,
            distanceLabel: '~1.5 km',
            rating: 4.7,
            isTrending: true,
            redeemedCount: 19,
        },
        {
            id: 'off-4',
            businessId: 'biz-botanical-walk',
            businessName: 'Heritage Canopy Walks',
            businessVerified: true,
            branchId: 'br-hc-1',
            branchLocality: 'MG Road',
            category: 'Tourist Attractions',
            title: '2-for-1 Sunday sunrise botanical & heritage walk',
            description: 'Bring a companion for a 2-hour guided loop covering historic bungalows and flowering trees.',
            discountType: 'BOGO',
            discountValue: 50,
            discountLabel: '2-FOR-1',
            terms: 'Starts 6:45 AM sharp at Queen Statue Junction. Includes pocket tree field guide.',
            startAt: pastIso(36),
            endAt: futureIso(42),
            status: 'PUBLISHED',
            redemptionMethod: 'QR_TOKEN',
            imageUrl: makeImg('#E4EFE0', '#35A995', '2-for-1 Sunrise Walk', 'Heritage Canopy Walks'),
            distanceMeters: 2200,
            distanceLabel: '~2.2 km',
            rating: 4.9,
            redeemedCount: 15,
        },
        {
            id: 'off-5',
            businessId: 'biz-ayur-studio',
            businessName: 'Prana Botanical Spa & Care',
            businessVerified: true,
            branchId: 'br-pr-1',
            branchLocality: 'Koramangala',
            category: 'Services & Wellness',
            title: '20% off 45-min restorative head & shoulder therapy',
            description: 'Cold-pressed sesame and vetiver oil treatment in quiet private rooms.',
            discountType: 'PERCENTAGE',
            discountValue: 20,
            discountLabel: '20% OFF',
            terms: 'Valid weekdays 10 AM – 4 PM. Redeem token at reception prior to session.',
            startAt: pastIso(72),
            endAt: futureIso(144),
            status: 'PUBLISHED',
            redemptionMethod: 'MERCHANT_CONFIRMATION',
            imageUrl: makeImg('#F4E5DC', '#FF725E', '20% OFF Wellness Care', 'Prana Botanical Spa'),
            distanceMeters: 1850,
            distanceLabel: '~1.9 km',
            rating: 4.6,
            redeemedCount: 31,
        },
    ];
    const videos = [
        {
            id: 'vid-1',
            businessId: 'biz-copper-kettle',
            businessName: 'Copper Kettle Roasters',
            businessVerified: true,
            branchId: 'br-ck-1',
            branchLocality: 'Indiranagar',
            category: 'Restaurants & Cafes',
            caption: 'Morning batch of cardamom buns out of the deck oven + washed estate pour-overs.',
            hashtags: ['#indiranagar', '#coffee', '#bakery'],
            linkedOfferId: 'off-1',
            linkedOfferTitle: '25% off morning pour-over + bun',
            linkedOfferDiscount: '25% OFF',
            linkedOfferEndAt: futureIso(18),
            videoUrl: '',
            posterUrl: makeImg('#E7DAC5', '#FF725E', 'Copper Kettle Morning', '0:18 Short Reel'),
            durationSeconds: 18,
            moderationStatus: 'READY',
            publishedAt: pastIso(6),
            distanceLabel: '~300 m',
            viewCount: 1420,
            saveCount: 118,
        },
        {
            id: 'vid-2',
            businessId: 'biz-terracotta-studio',
            businessName: 'Clay & Kiln Pottery Studio',
            businessVerified: true,
            branchId: 'br-ckiln-1',
            branchLocality: 'Indiranagar',
            category: 'Local Experiences',
            caption: 'From raw terracotta clay to your first thrown mug in 90 relaxed minutes.',
            hashtags: ['#pottery', '#workshops', '#bengaluru'],
            linkedOfferId: 'off-2',
            linkedOfferTitle: '₹300 off beginner wheel session',
            linkedOfferDiscount: '₹300 OFF',
            linkedOfferEndAt: futureIso(96),
            videoUrl: '',
            posterUrl: makeImg('#D6E6E1', '#35A995', 'Throw Your First Mug', '0:24 Short Reel'),
            durationSeconds: 24,
            moderationStatus: 'READY',
            publishedAt: pastIso(14),
            distanceLabel: '~600 m',
            viewCount: 980,
            saveCount: 94,
            sponsored: true,
        },
        {
            id: 'vid-3',
            businessId: 'biz-blossom-books',
            businessName: 'PageTurn Independent Books',
            businessVerified: true,
            branchId: 'br-pt-1',
            branchLocality: 'MG Road',
            category: 'Retail & Fashion',
            caption: 'Inside this week’s indie zine shelf and regional poetry picks on Church Street.',
            hashtags: ['#bookshop', '#indieprint'],
            linkedOfferId: 'off-3',
            linkedOfferTitle: '15% off indie fiction & zines',
            linkedOfferDiscount: '15% OFF',
            linkedOfferEndAt: futureIso(120),
            videoUrl: '',
            posterUrl: makeImg('#DFE6F0', '#17283F', 'Church Street Book Shelf', '0:21 Short Reel'),
            durationSeconds: 21,
            moderationStatus: 'READY',
            publishedAt: pastIso(20),
            distanceLabel: '~1.5 km',
            viewCount: 745,
            saveCount: 63,
        },
        {
            id: 'vid-4',
            businessId: 'biz-botanical-walk',
            businessName: 'Heritage Canopy Walks',
            businessVerified: true,
            branchId: 'br-hc-1',
            branchLocality: 'MG Road',
            category: 'Tourist Attractions',
            caption: 'Pink tabebuia canopies and 120-year-old stone landmarks at sunrise.',
            hashtags: ['#heritagewalk', '#cubbonpark'],
            linkedOfferId: 'off-4',
            linkedOfferTitle: '2-for-1 sunrise heritage walk',
            linkedOfferDiscount: '2-FOR-1',
            linkedOfferEndAt: futureIso(42),
            videoUrl: '',
            posterUrl: makeImg('#DCEAD6', '#35A995', 'Sunrise Canopy Trail', '0:28 Short Reel'),
            durationSeconds: 28,
            moderationStatus: 'READY',
            publishedAt: pastIso(30),
            distanceLabel: '~2.2 km',
            viewCount: 1105,
            saveCount: 141,
        },
    ];
    // Hydrate business sub-collections
    businesses.forEach((b) => {
        b.offers = offers.filter((o) => o.businessId === b.id);
        b.videos = videos.filter((v) => v.businessId === b.id);
    });
    const savedByUser = new Map([
        [
            'usr-cust-1',
            [
                {
                    savedId: 'sav-1',
                    targetType: 'OFFER',
                    targetId: 'off-1',
                    title: offers[0].title,
                    subtitle: 'Copper Kettle Roasters · Indiranagar',
                    imageUrl: offers[0].imageUrl,
                    category: offers[0].category,
                    distanceLabel: '~300 m',
                    expiryAt: offers[0].endAt,
                    offerStatus: 'PUBLISHED',
                    businessId: 'biz-copper-kettle',
                    savedAt: pastIso(4),
                },
            ],
        ],
    ]);
    const redeemedOfferUserPairs = new Set();
    const subscription = {
        id: 'sub-ck-1',
        businessId: 'biz-copper-kettle',
        planCode: 'GOLD',
        status: 'ACTIVE',
        startsAt: pastIso(24 * 12),
        endsAt: futureIso(24 * 18),
        configurationSnapshot: plans[1],
        invoices: [
            {
                id: 'inv-101',
                date: pastIso(24 * 12),
                amountInr: 2499,
                status: 'PAID',
                description: 'Gold Plan — Monthly Cycle',
            },
        ],
    };
    const analytics = {
        businessId: 'biz-copper-kettle',
        from: pastIso(24 * 7).slice(0, 10),
        to: new Date().toISOString().slice(0, 10),
        totals: {
            videoViews: 1420,
            profileVisits: 386,
            navigationIntents: 124,
            verifiedRedemptions: 42,
            saves: 118,
        },
        series: [
            { date: '2026-12-12', videoViews: 160, navigationIntents: 14, verifiedRedemptions: 5 },
            { date: '2026-12-13', videoViews: 210, navigationIntents: 19, verifiedRedemptions: 7 },
            { date: '2026-12-14', videoViews: 245, navigationIntents: 22, verifiedRedemptions: 8 },
            { date: '2026-12-15', videoViews: 185, navigationIntents: 15, verifiedRedemptions: 4 },
            { date: '2026-12-16', videoViews: 195, navigationIntents: 17, verifiedRedemptions: 5 },
            { date: '2026-12-17', videoViews: 220, navigationIntents: 20, verifiedRedemptions: 7 },
            { date: '2026-12-18', videoViews: 205, navigationIntents: 17, verifiedRedemptions: 6 },
        ],
        campaignPerformance: [
            {
                offerId: 'off-1',
                title: offers[0].title,
                status: 'PUBLISHED',
                views: 1420,
                navigationIntents: 124,
                redemptions: 42,
            },
        ],
    };
    const verifications = [
        {
            businessId: 'biz-pending-1',
            businessName: 'Loom & Indigo Handcrafts',
            ownerEmail: 'craft@loomindigo.in',
            categories: ['Retail & Fashion'],
            city: 'Bengaluru',
            submittedAt: pastIso(5),
            status: 'PENDING',
            documentsSummary: 'GST registration + storefront exterior photo + Indiranagar lease verified',
        },
        {
            businessId: 'biz-copper-kettle',
            businessName: 'Copper Kettle Roasters',
            ownerEmail: 'roast@nearly.local',
            categories: ['Restaurants & Cafes'],
            city: 'Bengaluru',
            submittedAt: pastIso(240),
            status: 'VERIFIED',
            documentsSummary: 'FSSAI + GST + branch pin confirmed',
        },
    ];
    const reports = [
        {
            id: 'rep-1',
            targetType: 'OFFER',
            targetId: 'off-3',
            targetTitle: offers[2].title,
            businessName: 'PageTurn Independent Books',
            reason: 'Stock clarification requested',
            details: 'Customer asked whether indie magazines from previous quarter qualify.',
            reportedAt: pastIso(3),
            status: 'OPEN',
        },
    ];
    const auditLogs = [
        {
            id: 'aud-1',
            actorId: 'usr-admin-1',
            actorRole: 'ADMIN',
            action: 'BUSINESS_VERIFIED',
            targetType: 'BUSINESS',
            targetId: 'biz-copper-kettle',
            summary: 'Approved merchant verification for Copper Kettle Roasters',
            occurredAt: pastIso(230),
        },
        {
            id: 'aud-2',
            actorId: 'usr-admin-1',
            actorRole: 'ADMIN',
            action: 'PLAN_CONFIG_UPDATED',
            targetType: 'PLAN',
            targetId: 'GOLD',
            summary: 'Verified Gold plan radius (500m) and active offer quota (10)',
            occurredAt: pastIso(120),
        },
    ];
    return {
        users,
        plans,
        businesses,
        offers,
        videos,
        savedByUser,
        redeemedOfferUserPairs,
        subscription,
        analytics,
        verifications,
        reports,
        auditLogs,
    };
}
function readJsonBody(req) {
    return new Promise((resolve) => {
        const chunks = [];
        req.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
        req.on('end', () => {
            if (chunks.length === 0) {
                resolve({});
                return;
            }
            try {
                resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
            }
            catch {
                resolve({});
            }
        });
    });
}
function sendJson(res, status, payload) {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json');
    res.end(payload === undefined ? '' : JSON.stringify(payload));
}
function haversineMeters(lat1, lng1, lat2, lng2) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 6371000;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a = Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}
export function createLocalApiPlugin() {
    const store = createSeedStore();
    const activeTokens = new Map(); // token -> userId
    const resolveUser = (req) => {
        const authHeader = req.headers.authorization;
        if (!authHeader?.startsWith('Bearer '))
            return null;
        const token = authHeader.slice(7);
        const uid = activeTokens.get(token);
        return store.users.find((u) => u.id === uid) ?? null;
    };
    return {
        name: 'nearly-local-api-middleware',
        configureServer(server) {
            server.middlewares.use('/api/v1', async (req, res, next) => {
                const url = new URL(req.url ?? '/', 'http://localhost');
                const path = url.pathname;
                const method = req.method ?? 'GET';
                try {
                    // Auth
                    if (method === 'POST' && path === '/auth/login') {
                        const body = await readJsonBody(req);
                        const user = store.users.find((u) => u.email === body.email && u.password === body.password);
                        if (!user) {
                            sendJson(res, 401, { message: 'Invalid email or password.' });
                            return;
                        }
                        const accessToken = `dev-token-${user.id}-${Date.now()}`;
                        activeTokens.set(accessToken, user.id);
                        const { password: _pw, ...safeUser } = user;
                        sendJson(res, 200, {
                            accessToken,
                            refreshToken: `dev-refresh-${user.id}`,
                            expiresAt: futureIso(2),
                            user: safeUser,
                        });
                        return;
                    }
                    if (method === 'POST' && path === '/auth/register') {
                        const body = await readJsonBody(req);
                        if (store.users.some((u) => u.email === body.email)) {
                            sendJson(res, 409, { message: 'An account with this email already exists.' });
                            return;
                        }
                        const newUser = {
                            id: `usr-${Date.now()}`,
                            email: String(body.email),
                            password: String(body.password),
                            displayName: String(body.displayName),
                            role: body.role === 'MERCHANT_OWNER' ? 'MERCHANT_OWNER' : 'CUSTOMER',
                            status: 'ACTIVE',
                        };
                        store.users.push(newUser);
                        const accessToken = `dev-token-${newUser.id}-${Date.now()}`;
                        activeTokens.set(accessToken, newUser.id);
                        const { password: _pw, ...safeUser } = newUser;
                        sendJson(res, 201, {
                            accessToken,
                            refreshToken: `dev-refresh-${newUser.id}`,
                            expiresAt: futureIso(2),
                            user: safeUser,
                        });
                        return;
                    }
                    if (method === 'POST' && path === '/auth/logout') {
                        const authHeader = req.headers.authorization;
                        if (authHeader?.startsWith('Bearer ')) {
                            activeTokens.delete(authHeader.slice(7));
                        }
                        res.statusCode = 204;
                        res.end();
                        return;
                    }
                    if (method === 'POST' && path === '/auth/forgot-password') {
                        sendJson(res, 200, {
                            message: 'Local preview mode: use token "NEARLY-RESET-2026" below to reset.',
                        });
                        return;
                    }
                    if (method === 'POST' && path === '/auth/reset-password') {
                        sendJson(res, 200, { message: 'Password reset completed.' });
                        return;
                    }
                    // Customer profile & saved
                    if (method === 'GET' && path === '/customers/me') {
                        const user = resolveUser(req);
                        if (!user) {
                            sendJson(res, 401, { message: 'Authentication required.' });
                            return;
                        }
                        const { password: _pw, ...safeUser } = user;
                        sendJson(res, 200, {
                            ...safeUser,
                            saved: store.savedByUser.get(user.id) ?? [],
                        });
                        return;
                    }
                    if (method === 'PATCH' && path === '/customers/me') {
                        const user = resolveUser(req);
                        if (!user) {
                            sendJson(res, 401, { message: 'Authentication required.' });
                            return;
                        }
                        const body = await readJsonBody(req);
                        if (typeof body.displayName === 'string')
                            user.displayName = body.displayName;
                        if (body.preferences) {
                            user.preferences = body.preferences;
                        }
                        const { password: _pw, ...safeUser } = user;
                        sendJson(res, 200, safeUser);
                        return;
                    }
                    if (method === 'POST' && path === '/customers/me/saved') {
                        const user = resolveUser(req);
                        if (!user) {
                            sendJson(res, 401, { message: 'Authentication required.' });
                            return;
                        }
                        const body = await readJsonBody(req);
                        const targetType = body.targetType;
                        const targetId = String(body.targetId);
                        const list = store.savedByUser.get(user.id) ?? [];
                        const offer = store.offers.find((o) => o.id === targetId);
                        const biz = store.businesses.find((b) => b.id === targetId);
                        const vid = store.videos.find((v) => v.id === targetId);
                        const item = {
                            savedId: `sav-${Date.now()}`,
                            targetType,
                            targetId,
                            title: offer?.title ?? biz?.name ?? vid?.caption ?? 'Saved item',
                            subtitle: offer?.businessName ?? biz?.categories.join(', ') ?? vid?.businessName ?? 'Nearby',
                            imageUrl: offer?.imageUrl ?? biz?.coverImageUrl ?? vid?.posterUrl ?? '',
                            category: offer?.category ?? biz?.categories[0] ?? vid?.category ?? 'Local',
                            distanceLabel: offer?.distanceLabel ?? vid?.distanceLabel,
                            expiryAt: offer?.endAt ?? vid?.linkedOfferEndAt,
                            offerStatus: offer?.status,
                            businessId: offer?.businessId ?? biz?.id ?? vid?.businessId ?? '',
                            savedAt: new Date().toISOString(),
                        };
                        store.savedByUser.set(user.id, [item, ...list]);
                        sendJson(res, 201, item);
                        return;
                    }
                    if (method === 'DELETE' && path.startsWith('/customers/me/saved/')) {
                        const user = resolveUser(req);
                        if (!user) {
                            sendJson(res, 401, { message: 'Authentication required.' });
                            return;
                        }
                        const savedId = path.replace('/customers/me/saved/', '');
                        const list = store.savedByUser.get(user.id) ?? [];
                        store.savedByUser.set(user.id, list.filter((s) => s.savedId !== savedId));
                        res.statusCode = 204;
                        res.end();
                        return;
                    }
                    // Discovery & search
                    if (method === 'GET' && path === '/discovery/nearby') {
                        const category = url.searchParams.get('category');
                        const rawLat = url.searchParams.get('lat');
                        const rawLng = url.searchParams.get('lng');
                        const lat = rawLat !== null && rawLat !== '' ? Number(rawLat) : Number.NaN;
                        const lng = rawLng !== null && rawLng !== '' ? Number(rawLng) : Number.NaN;
                        const radius = Number(url.searchParams.get('radius') || 5000);
                        const area = url.searchParams.get('area') || 'Indiranagar 100ft Rd';
                        const enrichedOffers = store.offers
                            .filter((o) => o.status === 'PUBLISHED')
                            .filter((o) => (!category ? true : o.category === category))
                            .map((o) => {
                            const biz = store.businesses.find((b) => b.id === o.businessId);
                            const br = biz?.branches[0];
                            if (!Number.isNaN(lat) && !Number.isNaN(lng) && br) {
                                const dist = haversineMeters(lat, lng, br.coordinates[1], br.coordinates[0]);
                                return { ...o, distanceMeters: dist, distanceLabel: undefined };
                            }
                            return o;
                        })
                            .filter((o) => (o.distanceMeters ? o.distanceMeters <= radius : true));
                        const matchedBiz = store.businesses.filter((b) => !category ? true : b.categories.includes(category));
                        const matchedVideos = store.videos.filter((v) => v.moderationStatus === 'READY' && (!category ? true : v.category === category));
                        sendJson(res, 200, {
                            items: enrichedOffers,
                            popularBusinesses: matchedBiz,
                            videos: matchedVideos,
                            page: 1,
                            hasMore: false,
                            appliedArea: area,
                        });
                        return;
                    }
                    if (method === 'GET' && path === '/search') {
                        const q = (url.searchParams.get('q') || '').toLowerCase();
                        const category = url.searchParams.get('category');
                        const openNow = url.searchParams.get('openNow') === 'true';
                        const matchedOffers = store.offers.filter((o) => {
                            if (o.status !== 'PUBLISHED')
                                return false;
                            if (category && o.category !== category)
                                return false;
                            if (!q)
                                return true;
                            return (o.title.toLowerCase().includes(q) ||
                                o.description.toLowerCase().includes(q) ||
                                o.businessName.toLowerCase().includes(q) ||
                                o.category.toLowerCase().includes(q));
                        });
                        const matchedBusinesses = store.businesses.filter((b) => {
                            if (category && !b.categories.includes(category))
                                return false;
                            if (openNow && !b.branches.some((br) => br.isOpenNow))
                                return false;
                            if (!q)
                                return true;
                            return (b.name.toLowerCase().includes(q) ||
                                b.description.toLowerCase().includes(q) ||
                                b.categories.some((c) => c.toLowerCase().includes(q)));
                        });
                        sendJson(res, 200, { offers: matchedOffers, businesses: matchedBusinesses });
                        return;
                    }
                    if (method === 'GET' && path === '/videos/feed') {
                        const category = url.searchParams.get('category');
                        const items = store.videos.filter((v) => v.moderationStatus === 'READY' && (!category ? true : v.category === category));
                        sendJson(res, 200, { items, page: 1, total: items.length, hasMore: false });
                        return;
                    }
                    if (method === 'GET' && path.startsWith('/businesses/')) {
                        const id = path.replace('/businesses/', '');
                        const biz = store.businesses.find((b) => b.id === id);
                        if (!biz) {
                            sendJson(res, 404, { message: 'Business not found.' });
                            return;
                        }
                        biz.offers = store.offers.filter((o) => o.businessId === biz.id);
                        biz.videos = store.videos.filter((v) => v.businessId === biz.id);
                        sendJson(res, 200, biz);
                        return;
                    }
                    if (method === 'GET' && path.startsWith('/branches/')) {
                        const id = path.replace('/branches/', '');
                        const br = store.businesses.flatMap((b) => b.branches).find((b) => b.id === id);
                        if (!br) {
                            sendJson(res, 404, { message: 'Branch not found.' });
                            return;
                        }
                        sendJson(res, 200, br);
                        return;
                    }
                    if (method === 'GET' && path.startsWith('/offers/')) {
                        const id = path.replace('/offers/', '');
                        const offer = store.offers.find((o) => o.id === id);
                        if (!offer) {
                            sendJson(res, 404, { message: 'Offer not found.' });
                            return;
                        }
                        sendJson(res, 200, offer);
                        return;
                    }
                    if (method === 'POST' && /^\/offers\/[^/]+\/redemptions$/.test(path)) {
                        const user = resolveUser(req);
                        if (!user) {
                            sendJson(res, 401, { message: 'Sign in to redeem offers.' });
                            return;
                        }
                        const offerId = path.split('/')[2];
                        const offer = store.offers.find((o) => o.id === offerId);
                        if (!offer || offer.status !== 'PUBLISHED' || new Date(offer.endAt) <= new Date()) {
                            sendJson(res, 400, { message: 'This offer is expired or unavailable.' });
                            return;
                        }
                        const pairKey = `${offerId}:${user.id}`;
                        if (store.redeemedOfferUserPairs.has(pairKey)) {
                            sendJson(res, 409, { message: 'You have already generated a redemption token for this offer.' });
                            return;
                        }
                        store.redeemedOfferUserPairs.add(pairKey);
                        offer.redeemedCount = (offer.redeemedCount ?? 0) + 1;
                        sendJson(res, 201, {
                            redemptionId: `red-${Date.now()}`,
                            offerId,
                            token: `NRL-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
                            status: 'ISSUED',
                            redeemedAt: new Date().toISOString(),
                            expiresAt: offer.endAt,
                            method: offer.redemptionMethod,
                        });
                        return;
                    }
                    if (method === 'POST' && path === '/reports') {
                        const body = await readJsonBody(req);
                        const rep = {
                            id: `rep-${Date.now()}`,
                            targetType: body.targetType || 'OFFER',
                            targetId: String(body.targetId),
                            targetTitle: String(body.targetId),
                            businessName: 'Reported listing',
                            reason: String(body.reason),
                            details: String(body.details),
                            reportedAt: new Date().toISOString(),
                            status: 'OPEN',
                        };
                        store.reports.unshift(rep);
                        sendJson(res, 201, { id: rep.id, status: rep.status });
                        return;
                    }
                    // Merchant endpoints
                    if (method === 'POST' && path === '/merchant/businesses') {
                        const user = resolveUser(req);
                        if (!user) {
                            sendJson(res, 401, { message: 'Authentication required.' });
                            return;
                        }
                        const body = await readJsonBody(req);
                        const biz = {
                            id: `biz-${Date.now()}`,
                            ownerUserId: user.id,
                            name: String(body.name),
                            description: String(body.description),
                            categories: body.categories ?? ['Restaurants & Cafes'],
                            verificationStatus: 'PENDING',
                            status: 'ACTIVE',
                            coverImageUrl: makeImg('#EDE4D3', '#FF725E', String(body.name), 'Pending Verification'),
                            rating: 5.0,
                            reviewCount: 0,
                            branches: [],
                            products: [],
                            offers: [],
                            videos: [],
                        };
                        store.businesses.push(biz);
                        user.businessId = biz.id;
                        sendJson(res, 201, biz);
                        return;
                    }
                    if (method === 'PATCH' && path.startsWith('/merchant/businesses/')) {
                        const id = path.replace('/merchant/businesses/', '');
                        const biz = store.businesses.find((b) => b.id === id);
                        if (!biz) {
                            sendJson(res, 404, { message: 'Business not found.' });
                            return;
                        }
                        const body = await readJsonBody(req);
                        if (typeof body.name === 'string')
                            biz.name = body.name;
                        if (typeof body.description === 'string')
                            biz.description = body.description;
                        if (Array.isArray(body.categories))
                            biz.categories = body.categories;
                        sendJson(res, 200, biz);
                        return;
                    }
                    if (method === 'POST' && /^\/merchant\/businesses\/[^/]+\/branches$/.test(path)) {
                        const bizId = path.split('/')[3];
                        const biz = store.businesses.find((b) => b.id === bizId);
                        if (!biz) {
                            sendJson(res, 404, { message: 'Business not found.' });
                            return;
                        }
                        const body = await readJsonBody(req);
                        const branch = {
                            id: `br-${Date.now()}`,
                            businessId: biz.id,
                            name: String(body.name),
                            address: String(body.address),
                            locality: String(body.locality),
                            city: String(body.city),
                            coordinates: body.coordinates,
                            openingHours: String(body.openingHours),
                            isOpenNow: true,
                            distanceLabel: '~400 m',
                            status: 'ACTIVE',
                        };
                        biz.branches.push(branch);
                        sendJson(res, 201, branch);
                        return;
                    }
                    if (method === 'POST' && path === '/merchant/products') {
                        const body = await readJsonBody(req);
                        const biz = store.businesses.find((b) => b.id === body.businessId);
                        if (!biz) {
                            sendJson(res, 404, { message: 'Business not found.' });
                            return;
                        }
                        const product = {
                            id: `prod-${Date.now()}`,
                            businessId: biz.id,
                            branchIds: body.branchIds ?? [],
                            title: String(body.title),
                            description: String(body.description),
                            price: typeof body.price === 'number' ? body.price : undefined,
                            currency: 'INR',
                            status: 'ACTIVE',
                        };
                        biz.products.push(product);
                        sendJson(res, 201, product);
                        return;
                    }
                    if (method === 'POST' && path === '/merchant/offers') {
                        const body = await readJsonBody(req);
                        const biz = store.businesses.find((b) => b.id === body.businessId);
                        if (!biz) {
                            sendJson(res, 404, { message: 'Business not found.' });
                            return;
                        }
                        const dType = body.discountType;
                        const dVal = Number(body.discountValue);
                        const offer = {
                            id: `off-${Date.now()}`,
                            businessId: biz.id,
                            businessName: biz.name,
                            businessVerified: biz.verificationStatus === 'VERIFIED',
                            branchId: String(body.branchId || biz.branches[0]?.id || ''),
                            branchLocality: biz.branches[0]?.locality || 'Indiranagar',
                            category: body.category || biz.categories[0],
                            title: String(body.title),
                            description: String(body.description),
                            discountType: dType,
                            discountValue: dVal,
                            discountLabel: dType === 'PERCENTAGE'
                                ? `${dVal}% OFF`
                                : dType === 'FLAT'
                                    ? `₹${dVal} OFF`
                                    : dType,
                            terms: String(body.terms),
                            startAt: String(body.startAt),
                            endAt: String(body.endAt),
                            status: 'PUBLISHED',
                            redemptionMethod: body.redemptionMethod || 'QR_TOKEN',
                            imageUrl: makeImg('#EDE4D3', '#FF725E', String(body.title).slice(0, 26), biz.name),
                            distanceLabel: '~350 m',
                            redeemedCount: 0,
                        };
                        store.offers.unshift(offer);
                        sendJson(res, 201, offer);
                        return;
                    }
                    if (method === 'PATCH' && path.startsWith('/merchant/offers/')) {
                        const id = path.replace('/merchant/offers/', '');
                        const offer = store.offers.find((o) => o.id === id);
                        if (!offer) {
                            sendJson(res, 404, { message: 'Offer not found.' });
                            return;
                        }
                        const body = await readJsonBody(req);
                        if (body.status)
                            offer.status = body.status;
                        if (body.title)
                            offer.title = String(body.title);
                        sendJson(res, 200, offer);
                        return;
                    }
                    if (method === 'POST' && path === '/merchant/videos/upload-intent') {
                        const body = await readJsonBody(req);
                        const vid = {
                            id: `vid-${Date.now()}`,
                            businessId: String(body.businessId),
                            businessName: store.businesses.find((b) => b.id === body.businessId)?.name ?? 'Merchant',
                            businessVerified: true,
                            branchId: String(body.branchId || ''),
                            branchLocality: 'Indiranagar',
                            category: 'Restaurants & Cafes',
                            caption: 'Processing upload...',
                            hashtags: [],
                            videoUrl: '',
                            posterUrl: makeImg('#E7DAC5', '#35A995', 'New Merchant Reel', 'Transcoded Preview'),
                            durationSeconds: Number(body.durationSeconds || 18),
                            moderationStatus: 'PROCESSING',
                            publishedAt: new Date().toISOString(),
                            distanceLabel: '~300 m',
                            viewCount: 0,
                            saveCount: 0,
                        };
                        store.videos.unshift(vid);
                        sendJson(res, 201, {
                            videoId: vid.id,
                            uploadUrl: `/dev-upload/${vid.id}`,
                            expiresAt: futureIso(1),
                            maxBytes: 50 * 1024 * 1024,
                        });
                        return;
                    }
                    if (method === 'POST' && /^\/merchant\/videos\/[^/]+\/publish$/.test(path)) {
                        const id = path.split('/')[3];
                        const vid = store.videos.find((v) => v.id === id);
                        if (!vid) {
                            sendJson(res, 404, { message: 'Video not found.' });
                            return;
                        }
                        const body = await readJsonBody(req);
                        vid.caption = String(body.caption);
                        vid.hashtags = body.hashtags ?? [];
                        vid.linkedOfferId = body.linkedOfferId ? String(body.linkedOfferId) : undefined;
                        const linked = store.offers.find((o) => o.id === vid.linkedOfferId);
                        if (linked) {
                            vid.linkedOfferTitle = linked.title;
                            vid.linkedOfferDiscount = linked.discountLabel;
                        }
                        vid.moderationStatus = 'READY';
                        sendJson(res, 200, vid);
                        return;
                    }
                    if (method === 'GET' && path === '/merchant/analytics') {
                        sendJson(res, 200, store.analytics);
                        return;
                    }
                    if (method === 'GET' && path === '/merchant/subscription') {
                        sendJson(res, 200, store.subscription);
                        return;
                    }
                    if (method === 'POST' && path === '/merchant/subscription/checkout') {
                        const body = await readJsonBody(req);
                        const planCode = body.planCode;
                        const plan = store.plans.find((p) => p.planCode === planCode);
                        if (!plan) {
                            sendJson(res, 404, { message: 'Plan not found.' });
                            return;
                        }
                        store.subscription = {
                            ...store.subscription,
                            planCode: plan.planCode,
                            status: 'ACTIVE',
                            configurationSnapshot: { ...plan },
                            invoices: [
                                {
                                    id: `inv-${Date.now()}`,
                                    date: new Date().toISOString(),
                                    amountInr: plan.priceInr,
                                    status: 'PAID',
                                    description: `${plan.displayName} Plan — ${String(body.billingPeriod || 'MONTHLY')}`,
                                },
                                ...store.subscription.invoices,
                            ],
                        };
                        sendJson(res, 200, { subscription: store.subscription });
                        return;
                    }
                    // Admin endpoints
                    if (method === 'GET' && path === '/admin/verifications') {
                        sendJson(res, 200, {
                            items: store.verifications,
                            page: 1,
                            total: store.verifications.length,
                            hasMore: false,
                        });
                        return;
                    }
                    if (method === 'POST' && /^\/admin\/businesses\/[^/]+\/(approve|reject)$/.test(path)) {
                        const parts = path.split('/');
                        const bizId = parts[3];
                        const action = parts[4];
                        const body = await readJsonBody(req);
                        const item = store.verifications.find((v) => v.businessId === bizId);
                        if (item) {
                            item.status = action === 'approve' ? 'VERIFIED' : 'REJECTED';
                        }
                        const biz = store.businesses.find((b) => b.id === bizId);
                        if (biz) {
                            biz.verificationStatus = action === 'approve' ? 'VERIFIED' : 'REJECTED';
                        }
                        store.auditLogs.unshift({
                            id: `aud-${Date.now()}`,
                            actorId: 'usr-admin-1',
                            actorRole: 'ADMIN',
                            action: action === 'approve' ? 'BUSINESS_APPROVED' : 'BUSINESS_REJECTED',
                            targetType: 'BUSINESS',
                            targetId: bizId,
                            summary: action === 'approve'
                                ? `Approved verification for ${item?.businessName ?? bizId}`
                                : `Rejected ${item?.businessName ?? bizId}: ${String(body.reason || '')}`,
                            occurredAt: new Date().toISOString(),
                        });
                        sendJson(res, 200, item ?? { businessId: bizId, status: 'VERIFIED' });
                        return;
                    }
                    if (method === 'GET' && path === '/admin/reports') {
                        sendJson(res, 200, {
                            items: store.reports,
                            page: 1,
                            total: store.reports.length,
                            hasMore: false,
                        });
                        return;
                    }
                    if (method === 'POST' && /^\/admin\/content\/[^/]+\/moderate$/.test(path)) {
                        const targetId = path.split('/')[3];
                        const body = await readJsonBody(req);
                        const decision = body.decision;
                        const rep = store.reports.find((r) => r.targetId === targetId);
                        if (rep)
                            rep.status = decision;
                        if (decision === 'REMOVED') {
                            const off = store.offers.find((o) => o.id === targetId);
                            if (off)
                                off.status = 'REJECTED';
                            const vid = store.videos.find((v) => v.id === targetId);
                            if (vid)
                                vid.moderationStatus = 'REJECTED';
                        }
                        store.auditLogs.unshift({
                            id: `aud-${Date.now()}`,
                            actorId: 'usr-admin-1',
                            actorRole: 'ADMIN',
                            action: `CONTENT_${decision}`,
                            targetType: rep?.targetType ?? 'CONTENT',
                            targetId,
                            summary: `${decision}: ${String(body.reason || '')}`,
                            occurredAt: new Date().toISOString(),
                        });
                        sendJson(res, 200, rep ?? { targetId, status: decision });
                        return;
                    }
                    if (method === 'GET' && (path === '/admin/plans' || path === '/subscriptions/plans')) {
                        sendJson(res, 200, { items: store.plans });
                        return;
                    }
                    if (method === 'PATCH' && path.startsWith('/admin/plans/')) {
                        const code = path.replace('/admin/plans/', '');
                        const plan = store.plans.find((p) => p.planCode === code);
                        if (!plan) {
                            sendJson(res, 404, { message: 'Plan not found.' });
                            return;
                        }
                        const body = await readJsonBody(req);
                        Object.assign(plan, body);
                        store.auditLogs.unshift({
                            id: `aud-${Date.now()}`,
                            actorId: 'usr-admin-1',
                            actorRole: 'ADMIN',
                            action: 'PLAN_CONFIG_UPDATED',
                            targetType: 'PLAN',
                            targetId: code,
                            summary: `Updated ${plan.displayName} plan (radius ${plan.maxRadiusMeters}m, ₹${plan.priceInr})`,
                            occurredAt: new Date().toISOString(),
                        });
                        sendJson(res, 200, plan);
                        return;
                    }
                    if (method === 'GET' && path === '/customers/me/redemptions') {
                        sendJson(res, 200, []);
                        return;
                    }
                    if (method === 'GET' && path === '/notifications') {
                        sendJson(res, 200, []);
                        return;
                    }
                    if (method === 'GET' && path === '/admin/users') {
                        const safeUsers = store.users.map(({ password: _pw, ...rest }) => ({
                            ...rest,
                            createdAt: new Date().toISOString(),
                        }));
                        sendJson(res, 200, { items: safeUsers, page: 1, total: safeUsers.length, hasMore: false });
                        return;
                    }
                    if (method === 'GET' && path === '/admin/analytics') {
                        sendJson(res, 200, {
                            totalUsers: store.users.length,
                            activeCustomers: store.users.filter((u) => u.role === 'CUSTOMER').length,
                            registeredMerchants: store.users.filter((u) => u.role === 'MERCHANT_OWNER').length,
                            approvedBusinesses: store.businesses.filter((b) => b.verificationStatus === 'VERIFIED').length,
                            activeBusinesses: store.businesses.length,
                            activeOffers: store.offers.filter((o) => o.status === 'PUBLISHED').length,
                            publishedVideos: store.videos.filter((v) => v.moderationStatus === 'READY').length,
                            subscriptionDistribution: { SILVER: 0, GOLD: 1, DIAMOND: 0, PLATINUM: 0 },
                        });
                        return;
                    }
                    if (method === 'GET' && path === '/admin/audit-logs') {
                        sendJson(res, 200, {
                            items: store.auditLogs,
                            page: 1,
                            total: store.auditLogs.length,
                            hasMore: false,
                        });
                        return;
                    }
                    next();
                }
                catch (err) {
                    sendJson(res, 500, {
                        message: err instanceof Error ? err.message : 'Local dev API error',
                    });
                }
            });
        },
    };
}
