'use client'
import './Permissions.css'
import React, { useState } from 'react'
import { useField } from '@payloadcms/ui'

/* ================= TYPES ================= */

type Permissions = {
  read: boolean
  create: boolean
  update: boolean
  delete: boolean
}

type CollectionPermissions = Record<string, Permissions>

type HierarchyNode =
  | string[]
  | {
      [key: string]: HierarchyNode
    }

/* ================= DEFAULT ================= */

const defaultPerms: Permissions = {
  read: false,
  create: false,
  update: false,
  delete: false,
}

/* ================= HIERARCHY ================= */

const collectionHierarchy: Record<string, HierarchyNode> = {
  CMS: {
    Menu: ['menu-group', 'menu', 'sub-menu'],
    Content: ['features', 'testimonial', 'seo', 'year', 'newLaunches'],
    Users: ['users', 'role'],
    Settings: ['global-settings'],
  },

  Media: {
    Assets: [
      'media',
      'bannerMedia',
      'productsMedia',
      'iconMedia',
      'testimonialsMedia',
      'blogsMedia',
      'banner',
      'document',
    ],
  },

  Products: {
    Categories: {
      Lighting: [
        'lighting-products',
        'lightingProductSize',
        'lightingProductChargingTime',
        'lightingProductBase',
        'lightingProductShape',
        'lightingProductFit',
      ],
      Flashlight: [
        'flashlight-products',
        'flashlightSubSegment',
        'flashlightLanternSubFilter',
        'flashlightPowercellSubFilter',
      ],
      Batteries: ['battery-products', 'batteryProductTypes'],
      Electricals: [
        'home-electricals-products',
        'homeElectricalsVariants',
        'homeElectricalsSwitchType',
        'homeElectricalsPoleType',
      ],
      Appliances: ['appliances-accessories-products', 'appliancesProductTypes'],
      MobileAccessories: ['mobile-accessories-products'],
      // MosquitoRacquetLiquidVaporiser: ['mosquitoRacquet-liquidVaporiser-products'],
      MosquitoRacquet: ['mosquitoRacquet-products'],
      LiquidVaporiser: ['liquidVaporiser-products'],
    },

    CommonProductAttributes: [
      'productTypes',
      'productCategory',
      'productSubCategory',
      'productMaterial',
      'productBrand',
      'productChargingType',
      'productPowerSource',
      'productSize',
    ],
  },

  Investors: {
    Reports: [
      'investorPresentations',
      'investorAnnualReports',
      'investorFinancialReports',
      'investorSubsidiaryAccounts',
      'investorAssociatesAccounts',
    ],
    Activities: ['investorsMeet'],
    Pages: ['investorsInformationPage', 'boardCommitteesPage'],
  },

  Pages: {
    Main: [
      'homePage',
      'aboutUsPage',
      'contactUsPage',
      'blogsPage',
      'newsPage',
      'innovationPage',
      'presencePage',
      'investorsPage',
      'sustainabilityPage',
      'talentPage',
      'privacyPolicyPage',
    ],

    ProductCategoryPages: [
      'lightingPage',
      'flashlightPage',
      'batteriesPage',
      'mobileAccessoriesPage',
      'appliancesAccessoriesPage',
      'homeElectriacalsPage',
      'mosquitoRacquetLiquidVaporiserPage',
    ],

    BatterySubProductPages: [
      'lithiumBatteryPage',
      'carbonZincPage',
      'coinBatteryPage',
      'powercellBatteryPage',
      'rechargeableBatteryPage',
      'shaktiBatteryPage',
      'ultimaAlkalinePage',
      'unirossBatteryPage',
    ],

    UltimaAlkalineBatterySubPage: ['ultimaAlkalineSubPage', 'ultimaProAlkalineSubPage'],

    FlashlightSubProductPages: [
      'batteryOperatedTorchesPage',
      'headlampsPage',
      'powercellBatteryOperatedTorchesPage',
      'rechargeableLanternPage',
      'rechargeableTorchesPage',
    ],

    HomeElectricalsSubProductPages: ['switchGear', 'wires'],

    ApplicancesAndAccessories: ['accessories', 'appliances', 'emergencyRangeAppliances'],

    MobileAccessories: ['powerBanksPage', 'chargingCablesPage', 'chargerPage'],

    ConsumerLightingSubProductPages: [
      'consumerLightingPage',
      'architecturalRange',
      'decorativeLighting',
      'downlights',
      'emergencyRange',
      'festiveRange',
      'ledBatten',
      'ledBulb',
      'ledPanels',
      'motionSensorRange',
      'outdoorLighting',
    ],

    ProfessionalLightingSubProductPages: [
      'professionalLightingPage',
      'commercial',
      'facade',
      'flood',
      'indoorArchitectural',
      'industrial',
      'outdoorArchitectural',
      'outdoorProfessionalLighting',
    ],

    LiquidVapouriserMultiLanguagePage: ['liquidVaporiserMultiLanguagePage','lvAddress'],

    AboutUsSubPages: [
      'boardOfDirectorsPage',
      'ourleadershipPage',
      'poweringProcessPage',
      'leadershipAtEvereadyPage',
      'lifeAtEvereadyPage',
      'manufacturingPage',
    ],

    NewsSubPages: ['mediaGalleryPage', 'inTheNews', 'pressReleases'],

    Campaigns: ['projectDurga', 'projectGoGreen', 'projectSaksham', 'projectSushasthya'],
  },

  Forms: {
    UserForms: [
      'feedbackForm',
      'warrentyForm',
      'productQueryForm',
      'designRequestForm',
      'contacts',
    ],
    Marketing: ['newsletters'],
  },

  Misc: {
    Other: ['social-media', 'pageQr', 'mobileAccessoriesFaq'],
  },

  System: {
    Internal: [
      'payload-kv',
      'payload-locked-documents',
      'payload-preferences',
      'payload-migrations',
    ],
  },
}

/* ================= HELPERS ================= */

const formatLabel = (text: string): string => {
  return text
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

/* ================= COMPONENT ================= */

const AllowedCollectionsSelector: React.FC = () => {
  const { value = {}, setValue } = useField<CollectionPermissions>({ path: 'permissions' })

  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({})
  const [expandedSubGroups, setExpandedSubGroups] = useState<Record<string, boolean>>({})

  const toggleGroup = (key: string) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [key]: !prev[key],
    }))
  }

  const toggleSubGroup = (key: string) => {
    setExpandedSubGroups((prev) => ({
      ...prev,
      [key]: !prev[key],
    }))
  }

  const togglePermission = (slug: string, perm: keyof Permissions) => {
    const current = value[slug] ?? { ...defaultPerms }

    const updated: Permissions = {
      ...current,
      [perm]: !current[perm],
    }

    if (updated.create || updated.update || updated.delete) {
      updated.read = true
    }

    setValue({
      ...value,
      [slug]: updated,
    })
  }

  /* ================= RENDER ================= */

  const renderNode = (
    node: HierarchyNode,
    parentKey: string = '',
    level: number = 0,
  ): React.ReactNode => {
    // 🔹 Final level (array of slugs)
    if (Array.isArray(node)) {
      if (!expandedSubGroups[parentKey]) return null

      return node.map((slug) => {
        const perms = value[slug] ?? defaultPerms
        const isReadDisabled = perms.create || perms.update || perms.delete

        return (
          <tr key={slug}>
            <td className="border p-2" style={{ paddingLeft: 20 + level * 16 }}>
              {formatLabel(slug)}
            </td>

            <td className="border p-2 text-center">
              <input
                type="checkbox"
                checked={perms.create}
                onChange={() => togglePermission(slug, 'create')}
              />
            </td>

            <td className="border p-2 text-center">
              <input
                type="checkbox"
                checked={perms.read}
                disabled={isReadDisabled}
                onChange={() => togglePermission(slug, 'read')}
              />
            </td>

            <td className="border p-2 text-center">
              <input
                type="checkbox"
                checked={perms.update}
                onChange={() => togglePermission(slug, 'update')}
              />
            </td>

            <td className="border p-2 text-center">
              <input
                type="checkbox"
                checked={perms.delete}
                onChange={() => togglePermission(slug, 'delete')}
              />
            </td>
          </tr>
        )
      })
    }

    // 🔹 Object (group / subgroup)
    return Object.entries(node).map(([key, valueNode]) => {
      const currentKey = parentKey ? `${parentKey}.${key}` : key
      const isTopLevel = level === 0

      const isExpanded = isTopLevel ? expandedGroups[key] : expandedSubGroups[currentKey]

      const toggle = isTopLevel ? () => toggleGroup(key) : () => toggleSubGroup(currentKey)

      return (
        <React.Fragment key={currentKey}>
          <tr>
            <td
              colSpan={5}
              className={`border p-2 font-semibold ${isTopLevel ? 'bg-gray-200' : 'bg-gray-100'}`}
              style={{ paddingLeft: 10 + level * 16 }}
            >
              <span onClick={toggle} style={{ cursor: 'pointer', marginRight: 8 }}>
                {isExpanded ? '−' : '+'}
              </span>
              {formatLabel(key)}
            </td>
          </tr>

          {isExpanded && renderNode(valueNode, currentKey, level + 1)}
        </React.Fragment>
      )
    })
  }

  return (
    <div className="permission-container overflow-x-auto">
      <table className="min-w-full border border-gray-300">
        <thead>
          <tr>
            <th className="border p-2 text-left">Collection</th>
            <th className="border p-2">Create</th>
            <th className="border p-2">Read</th>
            <th className="border p-2">Update</th>
            <th className="border p-2">Delete</th>
          </tr>
        </thead>

        <tbody>{renderNode(collectionHierarchy)}</tbody>
      </table>
    </div>
  )
}

export default AllowedCollectionsSelector
