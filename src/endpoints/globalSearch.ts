import type { PayloadRequest } from 'payload'
import { getPayload } from 'payload'
import config from '@payload-config'

export const globalSearchHandler = async (req: PayloadRequest) => {
  try {
    const { q } = req.query as any

    if (!q || !q.trim()) {
      return Response.json(
        { success: false, message: 'Search query (q) is required' },
        { status: 400 },
      )
    }

    const payload = await getPayload({ config })

    const results: {
      type: string
      collection: string
      id: string
      title: string
      slug: string
      url: string
      publishedDate: string | null
      hasValidHierarchy: boolean
    }[] = []

    /**
     * Searchable collections config
     */
    const SEARCHABLE_COLLECTIONS = [
      // Home Page
      {
        slug: 'homePage',
        fields: ['keywords'],
        resultType: 'Home Page',
        depth: 0,
        buildUrl: () => `/`,
      },
      // About US Page

      {
        slug: 'aboutUsPage',
        fields: ['keywords'],
        resultType: 'About Us Page',
        depth: 0,
        buildUrl: () => `/about-us/`,
      },

      // About Us Sub Pages

      {
        slug: 'poweringProcessPage',
        fields: ['keywords'],
        resultType: 'Powering Process Page',
        depth: 0,
        buildUrl: () => `/about-us/powering-progress/`,
      },

      {
        slug: 'leadershipAtEvereadyPage',
        fields: ['keywords'],
        resultType: 'Leadership At Eveready Page',
        depth: 0,
        buildUrl: () => `/about-us/eveready-leadership/`,
      },

      {
        slug: 'boardOfDirectorsPage',
        fields: ['keywords'],
        resultType: 'Board Of Directors Page',
        depth: 0,
        buildUrl: () => `/about-us/board-of-directors/`,
      },

      // Innovation Page
      {
        slug: 'innovationPage',
        fields: ['keywords'],
        resultType: 'Innovation Page',
        depth: 0,
        buildUrl: () => `/innovation`,
      },

      // Innovation Sub Pages
      {
        slug: 'manufacturingPage',
        fields: ['keywords'],
        resultType: 'Manufacturing Page',
        depth: 0,
        buildUrl: () => `/innovation/manufacturing/`,
      },

      // Presence Page
      {
        slug: 'presencePage',
        fields: ['keywords'],
        resultType: 'Presence Page',
        depth: 0,
        buildUrl: () => `/presence/`,
      },

      // Investors Page
      {
        slug: 'investorsPage',
        fields: ['keywords'],
        resultType: 'Investors Page',
        depth: 0,
        buildUrl: () => `/investors/`,
      },

      // Investors Sub Pages
      {
        slug: 'investorsInformationPage',
        fields: ['keywords'],
        resultType: 'Investors Information Page',
        depth: 0,
        buildUrl: () => `/investors/investor-information/`,
      },

      // Sustainability Page
      {
        slug: 'sustainabilityPage',
        fields: ['keywords'],
        resultType: 'Sustainability Page',
        depth: 0,
        buildUrl: () => `/sustainability/`,
      },

      // Newsroom Pages
      {
        slug: 'newsPage',
        fields: ['keywords'],
        resultType: 'NewsRoom Page',
        depth: 0,
        buildUrl: () => `/news/`,
      },

      // Newsroom Sub Pages
      {
        slug: 'mediaGalleryPage',
        fields: ['keywords'],
        resultType: 'Media Gallery Page',
        depth: 0,
        buildUrl: () => `/news/media-gallery/`,
      },

      // Talent Page
      {
        slug: 'talentPage',
        fields: ['keywords'],
        resultType: 'Talent Page',
        depth: 0,
        buildUrl: () => `/talent`,
      },

      // Talent Sub Page

      {
        slug: 'lifeAtEvereadyPage',
        fields: ['keywords'],
        resultType: 'Life At Eveready Page',
        depth: 0,
        buildUrl: () => `/talent/life-at-eveready`,
      },

      // Contact Us Page

      {
        slug: 'contactUsPage',
        fields: ['keywords'],
        resultType: 'Contact Us Page',
        depth: 0,
        buildUrl: () => `/contact-us/`,
      },

      // Battery Page
      {
        slug: 'carbonZincPage',
        fields: ['keywords'],
        resultType: 'Carbon Zinc Battery Page',
        depth: 0,
        buildUrl: () => `/products/batteries/carbon-zinc-batteries/`,
      },
      {
        slug: 'coinBatteryPage',
        fields: ['keywords'],
        resultType: 'Coin Battery Page',
        depth: 0,
        buildUrl: () => `/products/batteries/coin-batteries/`,
      },
      {
        slug: 'lithiumBatteryPage',
        fields: ['keywords'],
        resultType: 'Lithium Battery Page',
        depth: 0,
        buildUrl: () => `/products/batteries/lithium-batteries/`,
      },
      {
        slug: 'powercellBatteryPage',
        fields: ['keywords'],
        resultType: 'Powercell Carbon Zinc Battery Page',
        depth: 0,
        buildUrl: () => `/products/batteries/powercell-carbon-zinc-batteries/`,
      },
      {
        slug: 'rechargeableBatteryPage',
        fields: ['keywords'],
        resultType: 'Rechargeable Battery Page',
        depth: 0,
        buildUrl: () => `/products/batteries/rechargeable-batteries/`,
      },
      {
        slug: 'shaktiBatteryPage',
        fields: ['keywords'],
        resultType: 'Shakti Carbon Zinc Battery Page',
        depth: 0,
        buildUrl: () => `/products/batteries/shakti-carbon-zinc-batteries/`,
      },
      {
        slug: 'ultimaAlkalinePage',
        fields: ['keywords'],
        resultType: 'Ultima Alkaline Battery Page',
        depth: 0,
        buildUrl: () => `/products/batteries/ultima-alkaline-batteries/`,
      },
      {
        slug: 'ultimaAlkalineSubPage',
        fields: ['keywords'],
        resultType: 'Eveready Ultima Alkaline Battery Page',
        depth: 0,
        buildUrl: () =>
          `/products/batteries/ultima-alkaline-batteries/eveready-ultima-alkaline-batteries/`,
      },
      {
        slug: 'ultimaProAlkalineSubPage',
        fields: ['keywords'],
        resultType: 'Eveready Ultima Pro Alkaline Battery Page',
        depth: 0,
        buildUrl: () =>
          `/products/batteries/ultima-alkaline-batteries/eveready-ultima-pro-alkaline-batteries/`,
      },
      {
        slug: 'unirossBatteryPage',
        fields: ['keywords'],
        resultType: 'Uniross Battery Page',
        depth: 0,
        buildUrl: () => `/products/batteries/uniross-rechargeable-alkaline-batteries/`,
      },
      {
        slug: 'battery-products',
        fields: ['title', 'description', 'pdpTitleOne', 'description'],
        resultType: 'product',
        depth: 2,
        buildUrl: (doc: { slug: string }) => {
          return `/products/batteries/${doc.slug}`
        },
      },
      // Flashlight Products
      {
        slug: 'batteryOperatedTorchesPage',
        fields: ['keywords'],
        resultType: 'Battery Operated Torches Page',
        depth: 0,
        buildUrl: () => `/products/flashlight/battery-operated-torches/`,
      },
      {
        slug: 'headlampsPage',
        fields: ['keywords'],
        resultType: 'Headlamp Page',
        depth: 0,
        buildUrl: () => `/products/flashlight/headlamps/`,
      },
      {
        slug: 'powercellBatteryOperatedTorchesPage',
        fields: ['keywords'],
        resultType: 'Powercell Battery Operated Torches Page',
        depth: 0,
        buildUrl: () => `/products/flashlight/powercell-battery-operated-torches/`,
      },
      {
        slug: 'rechargeableLanternPage',
        fields: ['keywords'],
        resultType: 'Rechargeable Lantern Page',
        depth: 0,
        buildUrl: () => `/products/flashlight/rechargeable-lanterns/`,
      },
      {
        slug: 'rechargeableTorchesPage',
        fields: ['keywords'],
        resultType: 'Rechargeable Torches Page',
        depth: 0,
        buildUrl: () => `/products/flashlight/rechargeable-torches/`,
      },
      {
        slug: 'flashlight-products',
        fields: ['title', 'description', 'pdpTitleOne', 'description'],
        resultType: 'product',
        depth: 2,
        buildUrl: (doc: { slug: string }) => {
          return `/products/flashlight/${doc.slug}`
        },
      },
      // Lighting Product Pages
      {
        slug: 'lighting-products',
        fields: ['title', 'description', 'pdpTitleOne', 'description'],
        resultType: 'product',
        depth: 2,
        buildUrl: (doc: { slug: string }) => {
          return `/products/lighting/${doc.slug}`
        },
      },
      // Consumer Lighting Links
      {
        slug: 'ledBulb',
        fields: ['keywords'],
        resultType: 'Led Bulb Lighting Page',
        depth: 0,
        buildUrl: () => `/products/lighting/consumer-lighting/led-bulb/`,
      },
      {
        slug: 'architecturalRange',
        fields: ['keywords'],
        resultType: 'Architectural Range Lighting Page',
        depth: 0,
        buildUrl: () => `/products/lighting/consumer-lighting/architectural-range/`,
      },
      {
        slug: 'decorativeLighting',
        fields: ['keywords'],
        resultType: 'Decorative Lighting Page',
        depth: 0,
        buildUrl: () => `/products/lighting/consumer-lighting/decorative/`,
      },
      {
        slug: 'ledBatten',
        fields: ['keywords'],
        resultType: 'Batten Lighting Page',
        depth: 0,
        buildUrl: () => `/products/lighting/consumer-lighting/batten/`,
      },
      {
        slug: 'motionSensorRange',
        fields: ['keywords'],
        resultType: 'Motion Sensor Range Page',
        depth: 0,
        buildUrl: () => `/products/lighting/consumer-lighting/motion-sensor-range/`,
      },
      {
        slug: 'downlights',
        fields: ['keywords'],
        resultType: 'Downlights Ligthing Page',
        depth: 0,
        buildUrl: () => `/products/lighting/consumer-lighting/downlights/`,
      },
      {
        slug: 'emergencyRange',
        fields: ['keywords'],
        resultType: 'Emergency Range Lighting Page',
        depth: 0,
        buildUrl: () => `/products/lighting/consumer-lighting/emergency-range/`,
      },
      {
        slug: 'outdoorLighting',
        fields: ['keywords'],
        resultType: 'Outdoor Lighting Page',
        depth: 0,
        buildUrl: () => `/products/lighting/consumer-lighting/outdoor/`,
      },
      {
        slug: 'festiveRange',
        fields: ['keywords'],
        resultType: 'Festive Lights Lighting Page',
        depth: 0,
        buildUrl: () => `/products/lighting/consumer-lighting/festive-lights/`,
      },
      {
        slug: 'ledPanels',
        fields: ['keywords'],
        resultType: 'Panels Lighting Page',
        depth: 0,
        buildUrl: () => `/products/lighting/consumer-lighting/panels/`,
      },
      // Professional Lighting Products
      {
        slug: 'commercial',
        fields: ['keywords'],
        resultType: 'Commercial Lighting Page',
        depth: 0,
        buildUrl: () => `/products/lighting/professional-lighting/commercial/`,
      },
      {
        slug: 'flood',
        fields: ['keywords'],
        resultType: 'Flood Lighting Page',
        depth: 0,
        buildUrl: () => `/products/lighting/professional-lighting/flood/`,
      },
      {
        slug: 'indoorArchitectural',
        fields: ['keywords'],
        resultType: 'Indoor Architectural Lighting Page',
        depth: 0,
        buildUrl: () => `/products/lighting/professional-lighting/indoor-architectural/`,
      },
      {
        slug: 'industrial',
        fields: ['keywords'],
        resultType: 'Industrial Lighting Page',
        depth: 0,
        buildUrl: () => `/products/lighting/professional-lighting/industrial`,
      },
      {
        slug: 'outdoorArchitectural',
        fields: ['keywords'],
        resultType: 'Outdoor Landscape & Architectural Lighting Page',
        depth: 0,
        buildUrl: () =>
          `/products/lighting/professional-lighting/outdoor-landscape-and-architectural/`,
      },
      {
        slug: 'facade',
        fields: ['keywords'],
        resultType: 'Facade Lighting Page',
        depth: 0,
        buildUrl: () => `/products/lighting/professional-lighting/facade/`,
      },
      {
        slug: 'outdoorProfessionalLighting',
        fields: ['keywords'],
        resultType: 'Outdoor Lighting Page',
        depth: 0,
        buildUrl: () => `/products/lighting/professional-lighting/outdoor/`,
      },
      // Mobile Accessories Pages
      {
        slug: 'mobile-accessories-products',
        fields: ['title', 'description', 'pdpTitleOne', 'description'],
        resultType: 'product',
        depth: 2,
        buildUrl: (doc: { slug: string }) => {
          return `/products/mobile-accessories/${doc.slug}`
        },
      },
      {
        slug: 'chargingCablesPage',
        fields: ['keywords'],
        resultType: 'Charging Cable Page',
        depth: 0,
        buildUrl: () => `/products/mobile-accessories/charging-cables/`,
      },
      {
        slug: 'chargerPage',
        fields: ['keywords'],
        resultType: 'Chargers Page',
        depth: 0,
        buildUrl: () => `/products/mobile-accessories/chargers/`,
      },
      {
        slug: 'powerBanksPage',
        fields: ['keywords'],
        resultType: 'Power Bank Page',
        depth: 0,
        buildUrl: () => `/products/mobile-accessories/power-banks/`,
      },
      // Appliances & Accessories Page
      {
        slug: 'appliances-accessories-products',
        fields: ['title', 'description', 'pdpTitleOne', 'description'],
        resultType: 'product',
        depth: 2,
        buildUrl: (doc: { slug: string }) => {
          return `/products/appliances-and-accessories/${doc.slug}`
        },
      },
      {
        slug: 'accessories',
        fields: ['keywords'],
        resultType: 'Accessories Page',
        depth: 0,
        buildUrl: () => `/products/appliances-and-accessories/accessories/`,
      },
      {
        slug: 'appliances',
        fields: ['keywords'],
        resultType: 'Appliances Page',
        depth: 0,
        buildUrl: () => `/products/appliances-and-accessories/appliances/`,
      },
      {
        slug: 'emergencyRangeAppliances',
        fields: ['keywords'],
        resultType: 'Emergency Range Appliances Page',
        depth: 0,
        buildUrl: () => `/products/appliances-and-accessories/emergency-range/`,
      },

      // Home Electrical Products
      {
        slug: 'home-electricals-products',
        fields: ['title', 'description', 'pdpTitleOne', 'description'],
        resultType: 'product',
        depth: 2,
        buildUrl: (doc: { slug: string }) => {
          return `/products/home-electricals/${doc.slug}`
        },
      },
      {
        slug: 'switchGear',
        fields: ['keywords'],
        resultType: 'Switch Gear Page',
        depth: 0,
        buildUrl: () => `/products/home-electricals/switch-gears/`,
      },
      {
        slug: 'wires',
        fields: ['keywords'],
        resultType: 'Wires Page',
        depth: 0,
        buildUrl: () => `/products/home-electricals/wires/`,
      },

      // Mosquito Racquet Products
      {
        slug: 'mosquitoRacquet-products',
        fields: ['title', 'description', 'pdpTitleOne', 'description'],
        resultType: 'product',
        depth: 2,
        buildUrl: (doc: { slug: string }) => {
          return `/products/mosquito-racquet/${doc.slug}`
        },
      },
      {
        slug: 'blogsPage',
        fields: ['title', 'description'],
        resultType: 'blog',
        depth: 0,
        buildUrl: (doc: { slug: string }) => `/blogs/${doc.slug}`,
      },
    ]

    /**
     * Execute search on each collection
     */
    for (const collection of SEARCHABLE_COLLECTIONS) {
      const data = await payload.find({
        collection: collection.slug as any,
        where: {
          or: collection.fields.map((field) => ({
            [field]: { contains: q },
          })),
        },
        depth: collection.depth,
      })

      data.docs.forEach((doc: any) => {
        const url = collection.buildUrl(doc)
        results.push({
          type: collection.resultType,
          collection: collection.slug,
          id: doc.id,
          title: doc.title || collection.resultType,
          slug: doc.slug,
          url,
          publishedDate: doc.publishedDate ?? null,
          hasValidHierarchy: Boolean(doc.productType?.title && doc.productSize?.title),
        })
      })
    }
    return Response.json({
      success: true,
      query: q,
      total: results.length,
      results,
    })
  } catch (error) {
    console.error('Global search error:', error)
    return Response.json({ success: false, message: 'Global search failed' }, { status: 500 })
  }
}
