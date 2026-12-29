export type CountryCode = "IN" | "SG" | "MY" | "VN" | "GB" | "HU";

export interface OfficeLocation {
  label: string;
  address: string;
  cityTag?: string;
}

export interface IndiaBranch {
  id: string;
  country: string;
  countryCode: CountryCode;
  branchName: string;
  companyName: string;
  offices: readonly [OfficeLocation, OfficeLocation];
}

export interface InternationalBranch {
  id: string;
  country: string;
  countryCode: CountryCode;
  branchName: string;
  regionLabel: string;
  companyName: string;
  licenceNo: string;
  address: string;
}

export function getGoogleMapsDirectionsUrl(address: string): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;
}

export const INDIA_BRANCH: IndiaBranch = {
  id: "india",
  country: "India",
  countryCode: "IN",
  branchName: "India",
  companyName: "INFOZY SMS & AI INTELLISOFT LLP",
  offices: [
    {
      label: "Registration Office",
      cityTag: "Indore, M.P.",
      address:
        "107 BHOLARAM USTAD MARG, BHANWAR KUWA, INDORE – 452001 (M.P.), INDIA.",
    },
    {
      label: "Operator Office",
      cityTag: "Mumbai, Maharashtra",
      address:
        "307, Royal Palms, Aarey Milk Colony, Goregaon, Mumbai – Maharashtra 400065.",
    },
  ],
};

export const INTERNATIONAL_BRANCHES: readonly InternationalBranch[] = [
  {
    id: "singapore",
    country: "Singapore",
    countryCode: "SG",
    branchName: "Singapore",
    regionLabel: "Southeast Asia",
    companyName: "FARASSOO INTERNATIONAL PTE. LTD.",
    licenceNo: "201540529K",
    address: "22 SIN MING LANE #06-72 MIDVIEW CITY, SINGAPORE (573969)",
  },
  {
    id: "malaysia",
    country: "Malaysia",
    countryCode: "MY",
    branchName: "Malaysia",
    regionLabel: "Kuala Lumpur",
    companyName: "FARASSOO INTERNATIONAL SDN. BHD.",
    licenceNo: "1282986-A",
    address:
      "J-2-5, Soho, Jalan Solaris Mont Kiara, Kuala Lumpur, Malaysia – 50480.",
  },
  {
    id: "vietnam",
    country: "Vietnam",
    countryCode: "VN",
    branchName: "Vietnam",
    regionLabel: "Kien Giang Province",
    companyName: "India Telecom Company Limited",
    licenceNo: "1702187304",
    address:
      "10 Group II, Hon Me Hamlet, Tho Son Commune, Hon Dat District, Kien Giang Province, Vietnam.",
  },
  {
    id: "london",
    country: "United Kingdom",
    countryCode: "GB",
    branchName: "London",
    regionLabel: "United Kingdom",
    companyName: "FARASSOO INTERNATIONAL LTD",
    licenceNo: "11508765",
    address:
      "71–75 Shelton Street, Covent Garden, London, United Kingdom, WC2H 9JQ.",
  },
  {
    id: "budapest-hungary",
    country: "Hungary",
    countryCode: "HU",
    branchName: "Budapest – Hungary",
    regionLabel: "Pest vármegye",
    companyName: "SKYCOM TELECOMMUNICATION Kft.",
    licenceNo: "32821750",
    address: "Fő utca 1. Tök, Pest vármegye, 2073 Hungary.",
  },
];
