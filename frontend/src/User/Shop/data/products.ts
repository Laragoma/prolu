import type { ImageSourcePropType } from "react-native";
export type ProductCategory =
  | "Household Charge Points"
  | "Commercial Charge Points";

export interface ProductOffer {
  id: string;
  title: string;
  description: string;
  discount: string;
  paymentMethod: string;
}

export interface ProductFAQ {
  question: string;
  answer: string;
}

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  model: string;
  power: string;
  price: string;
  originalPrice: string;
  availability: boolean;
  delivery: string;
  colorName: string;
  images: ImageSourcePropType[];
  offers: ProductOffer[];
  specifications: string[];
  benefits: {
    replacement: string;
    installation: string;
    delivery: string;
    warranty: string;
    support: string;
  };
  highlights: {
    title: string;
    subtitle: string;
  }[];
  boxItems: string[];
  faqs: ProductFAQ[];
}

const commonOffers: ProductOffer[] = [
  {
    id: "credit",
    title: "Credit Card Offer",
    description: "Save on your purchase using eligible credit cards.",
    discount: "5% OFF",
    paymentMethod: "Credit Card",
  },
  {
    id: "debit",
    title: "Debit Card Offer",
    description: "Get additional savings with eligible debit cards.",
    discount: "3% OFF",
    paymentMethod: "Debit Card",
  },
  {
    id: "upi",
    title: "BHIM UPI Offer",
    description: "Enjoy savings when you pay through BHIM UPI.",
    discount: "2% OFF",
    paymentMethod: "BHIM UPI",
  },
];

const commonFAQs: ProductFAQ[] = [
  {
    question: "What is the power capacity of this charger?",
    answer:
      "The charger power capacity depends on the selected model. Check the product specifications before installation.",
  },
  {
    question: "Which electric vehicles are compatible?",
    answer:
      "Compatibility depends on the vehicle's charging connector and electrical requirements. Confirm compatibility before purchase.",
  },
  {
    question: "Is installation available?",
    answer:
      "Installation assistance can be arranged. Site requirements and installation charges should be confirmed with the seller.",
  },
  {
    question: "Does this charger come with a warranty?",
    answer:
      "Warranty coverage is subject to the applicable product and seller warranty terms.",
  },
];

export const products: Product[] = [
  {
    id: "Home1",
    name: "Calon Home EV Charger",
    category: "Household Charge Points",
    model: "CALON-HOME-7.4",
    power: "7.4kW",
    price: "₹35,999",
    originalPrice: "₹50,000",
    availability: true,
    delivery: "Free delivery | 8–10 days",
    colorName: "Night Black",
    images: [
  require("../../../../assets/shop/Home1/front.jpg"),
  require("../../../../assets/shop/Home1/side.jpg"),
  require("../../../../assets/shop/Home1/connector.jpg"),
  require("../../../../assets/shop/Home1/dimension.jpg"),
],
    offers: commonOffers,
    specifications: [
  "7.4kW AC Output Power",
  "Type 2 charging connector",
  "Maximum current: confirm with manufacturer",
  "Smart charging support",
  "Suitable electrical installation required",
],
    benefits: {
      replacement: "Within 7 Days",
      installation: "Available",
      delivery: "Free",
      warranty: "2 Years",
      support: "24x7",
    },
    highlights: [
      {
        title: "Smart Charging",
        subtitle: "A smarter charging experience for your EV.",
      },
      {
        title: "Compact Design",
        subtitle: "Designed for convenient home installation.",
      },
      {
        title: "EV Connect Ecosystem",
        subtitle: "Explore connected EV charging features.",
      },
    ],
    boxItems: [
      "EV Calon Home Charger",
      "Quick Start Guide",
      "Warranty Card",
      "Mounting Accessories",
    ],
    faqs: commonFAQs,
  },
  {
    id: "Home2",
    name: "Calon Home EV Charger",
    category: "Household Charge Points",
    model: "CALON-HOME-11",
    power: "11kW",
    price: "₹40,999",
    originalPrice: "₹55,000",
    availability: false,
    delivery: "Delivery availability to be confirmed",
    colorName: "Night Black",
    images: [
  require("../../../../assets/shop/Home2/front.jpg"),
  require("../../../../assets/shop/Home2/side.jpg"),
  require("../../../../assets/shop/Home2/connector.jpg"),
  require("../../../../assets/shop/Home2/dimension.jpg"),
],
    offers: commonOffers,
    specifications: [
      "11kW AC output power",
      "Type 2 charging connector",
      "Electrical installation assessment required",
      "Smart charging support",
      "Compatible vehicle requirements must be checked",
    ],
    benefits: {
      replacement: "Within 7 Days",
      installation: "Available",
      delivery: "Free",
      warranty: "2 Years",
      support: "24x7",
    },
    highlights: [
      {
        title: "Smart Charging",
        subtitle: "A smarter charging experience for your EV.",
      },
      {
        title: "Home Charging",
        subtitle: "Designed for residential charging setups.",
      },
      {
        title: "EV Connect Ecosystem",
        subtitle: "Explore connected EV charging features.",
      },
    ],
    boxItems: [
      "EV Calon Home Charger",
      "Quick Start Guide",
      "Warranty Card",
      "Mounting Accessories",
    ],
    faqs: commonFAQs,
  },
  {
    id: "Comm1",
    name: "Calon Commercial EV Charger",
    category: "Commercial Charge Points",
    model: "CALON-COMM-22",
    power: "22kW",
    price: "₹85,999",
    originalPrice: "₹1,10,000",
    availability: true,
    delivery: "Free delivery | 8–10 days",
    colorName: "Night Black",
    images: [
  require("../../../../assets/shop/Comm1/front.jpg"),
  require("../../../../assets/shop/Comm1/side.jpg"),
  require("../../../../assets/shop/Comm1/connector.jpg"),
  require("../../../../assets/shop/Comm1/dimension.jpg"),
],
    offers: commonOffers,
    specifications: [
      "22kW AC output power",
      "Type 2 charging connector",
      "Designed for commercial charging applications",
      "Professional installation required",
      "Electrical infrastructure assessment required",
    ],
    benefits: {
      replacement: "Within 7 Days",
      installation: "Available",
      delivery: "Free",
      warranty: "2 Years",
      support: "24x7",
    },
    highlights: [
      {
        title: "Commercial Charging",
        subtitle: "Designed for commercial charging locations.",
      },
      {
        title: "Smart Charging",
        subtitle: "Explore smart charging capabilities.",
      },
      {
        title: "EV Connect Ecosystem",
        subtitle: "Connected charging experience.",
      },
    ],
    boxItems: [
      "EV Calon Commercial Charger",
      "Installation Guide",
      "Warranty Card",
      "Mounting Accessories",
    ],
    faqs: commonFAQs,
  },
  {
    id: "Comm2",
    name: "Calon Commercial EV Charger",
    category: "Commercial Charge Points",
    model: "CALON-COMM-30",
    power: "30kW",
    price: "₹1,25,999",
    originalPrice: "₹1,50,000",
    availability: false,
    delivery: "Delivery availability to be confirmed",
    colorName: "Night Black",
    images: [
      require("../../../../assets/shop/Comm2/front.jpg"),
      require("../../../../assets/shop/Comm2/side.jpg"),
      require("../../../../assets/shop/Comm2/connector.jpg"),
      require("../../../../assets/shop/Comm2/dimension.jpg"),
    ],
    offers: commonOffers,
    specifications: [
      "30kW output power — confirm charger type with manufacturer",
      "Connector specifications to be confirmed",
      "Designed for commercial charging applications",
      "Professional installation required",
      "Electrical infrastructure assessment required",
    ],
    benefits: {
      replacement: "Within 7 Days",
      installation: "Available",
      delivery: "Free",
      warranty: "2 Years",
      support: "24x7",
    },
    highlights: [
      {
        title: "Commercial Charging",
        subtitle: "Designed for commercial charging locations.",
      },
      {
        title: "Charging Infrastructure",
        subtitle: "Explore charging solutions for businesses.",
      },
      {
        title: "EV Connect Ecosystem",
        subtitle: "Connected charging experience.",
      },
    ],
    boxItems: [
      "EV Calon Commercial Charger",
      "Installation Guide",
      "Warranty Card",
      "Mounting Accessories",
    ],
    faqs: commonFAQs,
  },
];

export const getProductById = (id: string): Product | undefined => {
  return products.find((product) => product.id === id);
};
