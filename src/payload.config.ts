// storage-adapter-import-placeholder
import dns from 'node:dns'
import { mongooseAdapter } from '@payloadcms/db-mongodb'
import { payloadCloudPlugin } from '@payloadcms/payload-cloud'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media/Media'
import { MenuGroup } from './collections/MenuGroup'
import { Role } from './collections/Role'
import { Menu } from './collections/Menu'
import { SubMenu } from './collections/SubMenu'
import { SocialMedia } from './collections/SocialMedia'
import { GlobalSetting } from './collections/GlobalSetting'
import { Seo } from './collections/Seo'
import { Banner } from './collections/Banner'
import { Features } from './collections/Features'
import { Newsletters } from './collections/NewsLetters'
import { Testimonial } from './collections/Testimonials'
import { Documents } from './collections/Media/Documents'
import { Contacts } from './collections/Contacts'
import { MediaBanner } from './collections/Media/Banner'
import { MediaProducts } from './collections/Media/Products'
import { MediaIcons } from './collections/Media/Icons'
import { MediaTestimonials } from './collections/Media/Testimonials'
import { Year } from './collections/Years'

// Pages
import { HomePages } from './collections/Pages/Homepage'
import { TalentPages } from './collections/Pages/Talentpage'
import { lightingpage } from './collections/Pages/Lightingpage'
import { BatteriesPage } from './collections/Pages/Batteriespage'
import { InvestorsPage } from './collections/Pages/Investorspage'
import { Flashlightpage } from './collections/Pages/Flashlightpage'
import { AboutusPages } from './collections/Pages/Aboutuspage'
import { BoradofdirectorPages } from './collections/Pages/Investors/BoardOfDirectorsPage'
import { OurleadershipPages } from './collections/Pages/Ourleadershippage'
import { NewsPages } from './collections/Pages/Newspage'
import { SustainabilityPages } from './collections/Pages/Sustainabilitypage'
import { InvestorsInformationPages } from './collections/Pages/InvestorsInformationPage'
// Products
import { ProductTypes } from './collections/Products/ProductTypes'
import { ProductCategory } from './collections/Products/ProductCategory'
import { ProductSubCategory } from './collections/Products/ProductSubCategory'
import { ProductMaterial } from './collections/Products/ProductMaterial'
import { ProductBrand } from './collections/Products/ProductBrand'
import { ProductChargingType } from './collections/Products/ProductChargingType'
import { ProductPowerSource } from './collections/Products/ProductPowerSource'
import { ProductSize } from './collections/Products/ProductSize'
import { BatteryProductTypes } from './collections/Products/BatteryProductTypes'
import { FlashlightProducts } from './collections/Products/ProductCollection/FlashlightsProducts'
import { BatteryProducts } from './collections/Products/ProductCollection/BatteryProducts'
import { InvestorPresentations } from './collections/Pages/Investors/InvestorPresentations'
import { InvestorAnnualReports } from './collections/Pages/Investors/InvestorAnnualReports'
import { InvestorFinancialReports } from './collections/Pages/Investors/InvestorFinancialReports'
import { InvestorMeet } from './collections/Pages/Investors/InvestorMeets'
import { UltimaAlkalinePage } from './collections/Pages/BatteryPages/UltimaAlkalinePage'
import { FlashlightSubSegment } from './collections/Products/FlashlightSubSegment'
import { FlashlightLanternSubFilter } from './collections/Products/FlashlightLanternSubFilter'
import { FlashlightPowercellSubFilter } from './collections/Products/FlashlightPowercellSubFilter'
import { ConsumerLightingPage } from './collections/Pages/LightingPages/ConsumerLightingPage'
import { ProfessionalLightingPage } from './collections/Pages/LightingPages/ProfessionalLightingPage'
import { InvestorSubsidiaryAccounts } from './collections/Pages/Investors/InvestorSubsidiaryAccounts'
import { InvestorAssociatesAccounts } from './collections/Pages/Investors/InvestorAssociatesAccounts'
import { MobileAccessoriespage } from './collections/Pages/MobileAccessoriespage'
import { MobileAccessoriesProducts } from './collections/Products/ProductCollection/MobileAccessoriesProducts'
import { CarbonZincPage } from './collections/Pages/BatteryPages/CarbonZincPage'
import { UnirossBatteryPage } from './collections/Pages/BatteryPages/UnirossBatteryPage'
import { CoinBatteryPage } from './collections/Pages/BatteryPages/CoinBatteryPage'
import { PowercellBatteryPage } from './collections/Pages/BatteryPages/PowercellBatteryPage'
import { RechargeableBatteryPage } from './collections/Pages/BatteryPages/RechargeableBatteryPage'
import { ShaktiBatteryPage } from './collections/Pages/BatteryPages/ShaktiBatteryPage'
import { NewLaunches } from './collections/NewLaunches'
import { WarrentyForm } from './collections/WarrentyForms'
import { MosquitoRacquetPage } from './collections/Pages/MosquitoRacquet'
import { MosquitoRacquetProducts } from './collections/Products/ProductCollection/MosquitoRacquetProducts'
import { LedBulb } from './collections/Pages/LightingPages/SubPages/Consumer/LedBulb'
import { ArchitecturalRange } from './collections/Pages/LightingPages/SubPages/Consumer/ArchitecturalRange'
import { DecorativeLighting } from './collections/Pages/LightingPages/SubPages/Consumer/DecorativeLighting'
import { Downlights } from './collections/Pages/LightingPages/SubPages/Consumer/Downlights'
import { EmergencyRange } from './collections/Pages/LightingPages/SubPages/Consumer/EmergencyRange'
import { FestiveRange } from './collections/Pages/LightingPages/SubPages/Consumer/FestiveRange'
import { LedBatten } from './collections/Pages/LightingPages/SubPages/Consumer/LedBatten'
import { LedPanels } from './collections/Pages/LightingPages/SubPages/Consumer/LedPanels'
import { MotionSensorRange } from './collections/Pages/LightingPages/SubPages/Consumer/MotionSensorRange'
import { OutdoorLighting } from './collections/Pages/LightingPages/SubPages/Consumer/OutdoorLighting'
import { Commercial } from './collections/Pages/LightingPages/SubPages/Professional/Commercial'
import { Facade } from './collections/Pages/LightingPages/SubPages/Professional/Facade'
import { Flood } from './collections/Pages/LightingPages/SubPages/Professional/Flood'
import { IndoorArchitectural } from './collections/Pages/LightingPages/SubPages/Professional/IndoorArchitectural'
import { Industrial } from './collections/Pages/LightingPages/SubPages/Professional/Industrial'
import { OutdoorArchitectural } from './collections/Pages/LightingPages/SubPages/Professional/OutdoorArchitectural'
import { OutdoorProfessionalLighting } from './collections/Pages/LightingPages/SubPages/Professional/OutdoorProfessionalLighting'
import { LightingProducts } from './collections/Products/ProductCollection/LightingProducts'
import { HomeElectricalspage } from './collections/Pages/HomeElectricalspage'
import { HomeElectricalsProducts } from './collections/Products/ProductCollection/HomeElectricalsProducts'
import { HomeElectricalsVariants } from './collections/Products/HomeElectricalsVariants'
import { HomeElectricalsSwitchType } from './collections/Products/HomeElectricalsSwitchType'
import { HomeElectricalsPoleType } from './collections/Products/HomeElectricalsPoleType'
import { ProjectDurga } from './collections/Pages/SustainabilityPages/ProjectDurga'
import { ProjectSaksham } from './collections/Pages/SustainabilityPages/ProjectSaksham'
import { ProjectSushasthya } from './collections/Pages/SustainabilityPages/ProjectSushasthya'
import { PowerBanksPage } from './collections/Pages/MobileAccessories/PowerBanksPage'
import { ChargingCablesPage } from './collections/Pages/MobileAccessories/ChargingCablesPage'
import { ChargersPage } from './collections/Pages/MobileAccessories/ChargersPage'
import { ProjectGoGreen } from './collections/Pages/SustainabilityPages/ProjectGoGreen'
import { SwitchGear } from './collections/Pages/HomeElectricalsPage/SwitchGear'
import { Wires } from './collections/Pages/HomeElectricalsPage/Wires'
import { PoweringProcessPage } from './collections/Pages/AboutUs/PoweringProcessPage'
import { AppliancesandAccessoriesPage } from './collections/Pages/Appliances&Accessoriespage'
import { AppliancesAccessoriesProducts } from './collections/Products/ProductCollection/AppliancesAccessoriesProducts'
import { AppliancesProductTypes } from './collections/Products/AppliancesProductTypes'
import { Accessories } from './collections/Pages/ApplianceAccessories/Accessories'
import { Appliances } from './collections/Pages/ApplianceAccessories/Appliances'
import { EmergencyRangeAppliances } from './collections/Pages/ApplianceAccessories/EmergencyRangeAppliances'
import { BatterOperatedTorchesPage } from './collections/Pages/FlashlightPages/BatterOperatedTorchesPage'
import { RechargeableTorchesPage } from './collections/Pages/FlashlightPages/RechargeableTorchesPage'
import { HeadlampsPage } from './collections/Pages/FlashlightPages/HeadlampsPage'
import { PowercellBatterOperatedTorchesPage } from './collections/Pages/FlashlightPages/PowercellBatterOperatedTorchesPage'
import { RechargeableLanternPage } from './collections/Pages/FlashlightPages/RechargeableLanternPage'
import { ContactUsPage } from './collections/Pages/ContactUsPage'
import { FeedBackForms } from './collections/FeedBackForms'
import { ManufacturingPage } from './collections/Pages/Innovation/ManufacturingPage'
import { LifeAtEvereadyPage } from './collections/Pages/LifeAtEvereadyPage'
import { UltimaAlkalineSubPage } from './collections/Pages/BatteryPages/SubSubPages/UltimaAlkalineSubPage'
import { UltimaProAlkalineSubPage } from './collections/Pages/BatteryPages/SubSubPages/UltimaProAlkalineSubPage'
import { MediaGalleryPage } from './collections/Pages/News/MediaGalleryPage'
import { LeadershipAtEvereadyPage } from './collections/Pages/AboutUs/LeadershipAtEvereadyPage'
import { InnovationPage } from './collections/Pages/InnovationPage'
import { InTheNews } from './collections/Pages/News/InTheNews'
import { PressReleases } from './collections/Pages/News/PressRelease'
import { PresencePage } from './collections/Pages/PresencePage'
import { MobileAccessoriesFaq } from './collections/ProductsFaq/MobileAccessoriesFaq'
import { LithiumBatteryPage } from './collections/Pages/BatteryPages/LithiumBatteryPage'
import { BoardCommitteesPage } from './collections/Pages/BoardCommitteesPage'
import { PageQr } from './collections/PageQr'
import { BlogsPages } from './collections/Pages/Blogspage'
import { MediaBlogs } from './collections/Media/Blogs'
import { ProductQueryForm } from './collections/Products/ProductCollection/ProductsQuery/ProductQueryForms'
import { DesignRequestForm } from './collections/Products/ProductCollection/ProductsQuery/DesignRequestForms'
import { globalSearchHandler } from './endpoints/globalSearch'
import { LightingProductSize } from './collections/Products/ConsumerLightingFilters/LightingProductSize'
import { LightingProductChargingTime } from './collections/Products/ConsumerLightingFilters/LightingProductChargingTime'
import { LightingProductBase } from './collections/Products/ConsumerLightingFilters/LightingProductBase'
import { LightingProductShape } from './collections/Products/ConsumerLightingFilters/LightingProductShape'
import { LightingProductFit } from './collections/Products/ConsumerLightingFilters/LightingProductFit'
import { LiquidVaporiserProducts } from './collections/Products/ProductCollection/LiquidVaporiserProducts'
import { PrivacyPolicyPages } from './collections/Pages/PrivacyPolicyPage'
import { MosquitoRacquetLiquidVaporiserProducts } from './collections/Products/ProductCollection/MosquitoRacquetLiquidVaporiserProducts'
import { MosquitoRacquetLiquidVaporiserPage } from './collections/Pages/MosquitoRacquetLiquidVaporiser'
import { LiquidVaporiserPage } from './collections/Pages/LiquidVaporiserPage'
import { LiquidVaporiserMultiLanguagePage } from './collections/Pages/liquidvapourisermultilanguagepage'
import { LvAddress } from './collections/Pages/LiquidVaporiser/LvAddress'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)
if (process.env.NODE_ENV === 'development') {
  dns.setServers(['8.8.8.8', '8.8.4.4'])
}
export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  defaultDepth: 3,
  collections: [
    Users,
    Media,
    MenuGroup,
    Menu,
    SubMenu,
    SocialMedia,
    Role,
    GlobalSetting,
    Seo,
    Banner,
    Features,
    LiquidVaporiserProducts,
    LightingProducts,
    FlashlightProducts,
    BatteryProducts,
    MobileAccessoriesProducts,
    MosquitoRacquetProducts,
    AppliancesAccessoriesProducts,
    AppliancesProductTypes,
    Newsletters,
    Testimonial,
    Documents,
    Contacts,
    MediaBanner,
    MediaProducts,
    MediaIcons,
    MediaTestimonials,
    Year,
    HomeElectricalsProducts,
    HomeElectricalsVariants,
    HomeElectricalsSwitchType,
    HomeElectricalsPoleType,
    ProductTypes,
    ProductCategory,
    ProductSubCategory,
    ProductMaterial,
    ProductBrand,
    ProductChargingType,
    ProductPowerSource,
    ProductSize,
    FlashlightSubSegment,
    FlashlightLanternSubFilter,
    BatteryProductTypes,
    InvestorPresentations,
    InvestorAnnualReports,
    InvestorFinancialReports,
    InvestorSubsidiaryAccounts,
    InvestorAssociatesAccounts,
    FlashlightPowercellSubFilter,
    InvestorMeet,
    NewLaunches,
    HomePages,
    TalentPages,
    MosquitoRacquetPage,
    lightingpage,
    HomeElectricalspage,
    BatteriesPage,
    InvestorsPage,
    Flashlightpage,
    MobileAccessoriespage,
    UltimaAlkalinePage,
    UnirossBatteryPage,
    CarbonZincPage,
    CoinBatteryPage,
    PowercellBatteryPage,
    RechargeableBatteryPage,
    ShaktiBatteryPage,
    ConsumerLightingPage,
    ProfessionalLightingPage,
    AboutusPages,
    BoradofdirectorPages,
    OurleadershipPages,
    NewsPages,
    SustainabilityPages,
    WarrentyForm,
    LedBulb,
    ArchitecturalRange,
    DecorativeLighting,
    Downlights,
    EmergencyRange,
    FestiveRange,
    LedBatten,
    LedPanels,
    MotionSensorRange,
    OutdoorLighting,
    Commercial,
    Facade,
    Flood,
    IndoorArchitectural,
    Industrial,
    OutdoorArchitectural,
    OutdoorProfessionalLighting,
    ProjectDurga,
    ProjectGoGreen,
    ProjectSaksham,
    ProjectSushasthya,
    PowerBanksPage,
    ChargingCablesPage,
    ChargersPage,
    SwitchGear,
    Wires,
    InvestorsInformationPages,
    PoweringProcessPage,
    AppliancesandAccessoriesPage,
    Accessories,
    Appliances,
    EmergencyRangeAppliances,
    BatterOperatedTorchesPage,
    PowercellBatterOperatedTorchesPage,
    RechargeableTorchesPage,
    HeadlampsPage,
    RechargeableLanternPage,
    ContactUsPage,
    FeedBackForms,
    ManufacturingPage,
    LifeAtEvereadyPage,
    UltimaAlkalineSubPage,
    UltimaProAlkalineSubPage,
    MediaGalleryPage,
    LeadershipAtEvereadyPage,
    InnovationPage,
    InTheNews,
    PressReleases,
    PresencePage,
    MobileAccessoriesFaq,
    LithiumBatteryPage,
    BoardCommitteesPage,
    PageQr,
    BlogsPages,
    MediaBlogs,
    ProductQueryForm,
    DesignRequestForm,
    LightingProductSize,
    LightingProductChargingTime,
    LightingProductBase,
    LightingProductShape,
    LightingProductFit,
    PrivacyPolicyPages,
    LiquidVaporiserPage,
    LiquidVaporiserMultiLanguagePage,
    MosquitoRacquetLiquidVaporiserProducts,
    MosquitoRacquetLiquidVaporiserPage,
    LvAddress,
  ],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  cors: '*',
  db: mongooseAdapter({
    url: process.env.DATABASE_URI || '',
    bulkOperationsSingleTransaction: true,
  }),
  sharp,
  plugins: [
    payloadCloudPlugin(),
    s3Storage({
      collections: {
        media: {
          prefix: `${process.env.ENV_TYPE}/media`,
          disablePayloadAccessControl: true,
          generateFileURL: ({ prefix, filename }) =>
            `${process.env.CONTENT_URL}/${prefix}/${filename}`,
        },
        bannerMedia: {
          prefix: `${process.env.ENV_TYPE}/banners`,
          disablePayloadAccessControl: true,
          generateFileURL: ({ prefix, filename }) =>
            `${process.env.CONTENT_URL}/${prefix}/${filename}`,
        },
        iconMedia: {
          prefix: `${process.env.ENV_TYPE}/icons`,
          disablePayloadAccessControl: true,
          generateFileURL: ({ prefix, filename }) =>
            `${process.env.CONTENT_URL}/${prefix}/${filename}`,
        },
        document: {
          prefix: `${process.env.ENV_TYPE}/documents`,
          disablePayloadAccessControl: true,
          generateFileURL: ({ prefix, filename }) =>
            `${process.env.CONTENT_URL}/${prefix}/${filename}`,
        },
        warrentyForm: {
          prefix: `${process.env.ENV_TYPE}/warrentyForm`,
          disablePayloadAccessControl: true,
          generateFileURL: ({ prefix, filename }) =>
            `${process.env.CONTENT_URL}/${prefix}/${filename}`,
        },
        designRequestForm: {
          prefix: `${process.env.ENV_TYPE}/designRequestForm`,
          disablePayloadAccessControl: true,
          generateFileURL: ({ prefix, filename }) =>
            `${process.env.CONTENT_URL}/${prefix}/${filename}`,
        },
        productsMedia: {
          prefix: `${process.env.ENV_TYPE}/products`,
          disablePayloadAccessControl: true,
          generateFileURL: ({ prefix, filename }) =>
            `${process.env.CONTENT_URL}/${prefix}/${filename}`,
        },
        testimonialsMedia: {
          prefix: `${process.env.ENV_TYPE}/testimonials`,
          disablePayloadAccessControl: true,
          generateFileURL: ({ prefix, filename }) =>
            `${process.env.CONTENT_URL}/${prefix}/${filename}`,
        },
        contacts: {
          prefix: `${process.env.ENV_TYPE}/contacts-documents`,
          disablePayloadAccessControl: true,
          generateFileURL: ({ prefix, filename }) =>
            `${process.env.CONTENT_URL}/${prefix}/${filename}`,
        },
      },
      bucket: process.env.S3_BUCKET || '',
      disableLocalStorage: true,
      config: {
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
        },
        region: process.env.S3_REGION,
      },
    }),
  ],
  localization: {
    locales: [
      {
        label: 'English',
        code: 'en',
      },
      {
        label: 'Hindi',
        code: 'hi',
      },
      {
        label: 'Malayalam',
        code: 'ml',
      },
      {
        label: 'Tamil',
        code: 'ta',
      },
      {
        label: 'Telgu',
        code: 'te',
      },
      {
        label: 'Kannada',
        code: 'kn',
      },
    ],
    defaultLocale: 'en', // required
    fallback: true, // defaults to true
  },
  endpoints: [
    {
      path: '/global-search',
      method: 'get',
      handler: globalSearchHandler,
    },
    {
      path: '/health',
      method: 'get',
      handler: async (args) => {
        return Response.json({
          status: 200,
          send: 'ok',
        })
      },
    },
  ],
  // email: nodemailerAdapter({
  //   defaultFromAddress: process.env.ADDRESS || '',
  //   defaultFromName: process.env.NAME || '',
  //   transportOptions: {
  //     host: process.env.SMTP_HOST,
  //     port: process.env.PORT,
  //     auth: {
  //       user: process.env.SMTP_USER,
  //       pass: process.env.SMTP_PASS,
  //     },
  //   },
  // }),
  email: nodemailerAdapter({
  defaultFromAddress: process.env.ADDRESS || '',
  defaultFromName: process.env.NAME || 'Eveready',

  transportOptions: {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),

    secure: false,
    requireTLS: true,

    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },

    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  },
}),
  onInit: async (payload) => {
    // Seed default Administrator role if not present
    const existingAdminRole = await payload.find({
      collection: 'role',
      where: {
        value: {
          equals: 'ADMIN',
        },
      },
    })

    if (existingAdminRole.totalDocs === 0) {
      const adminRole = await payload.create({
        collection: 'role',
        data: {
          label: 'ADMINISTRATOR',
          value: 'ADMIN',
        },
      })
      const existingAdminUser = await payload.find({
        collection: 'users',
        where: {
          role: {
            equals: adminRole.id,
          },
        },
      })

      if (existingAdminUser.totalDocs === 0) {
        await payload.create({
          collection: 'users',
          data: {
            email: 'admin@gmail.com',
            password: 'admin123',
            role: adminRole?.id,
          },
        })
      }
    }
  },
})
