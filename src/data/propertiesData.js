/**
 * Centralized Properties Database
 * 
 * Contains all property data used across the application.
 * Each property includes comprehensive information for investment analysis.
 * 
 * Structure:
 * - Basic info: id, title, price, location, image, type
 * - Investment metrics: roi, totalInvestors, funded, monthlyIncome
 * - Financial details: grossRent, netRent, expenses, appreciation
 * - Property details: yearBuilt, parkingSpaces, lotSize, features
 * - Tokenization: totalTokens, availableTokens, tokenPrice, contractAddress
 * - Agent info: name, phone, email, image
 */
export const propertiesData = {
  1: {
    id: 1,
    title: 'Modern Villa with Pool',
    price: {
      usd: 850000,
      eth: 425
    },
    location: 'Beverly Hills, CA',
    image: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80',
    type: 'villa',
    roi: '7.2%',
    metrics: {
      totalInvestors: 142,
      funded: '89%',
      minInvestment: '$10',
      monthlyIncome: '$520',
      appreciation: '4.5%',
      rentalYield: '5.8%',
      totalReturn: '10.3%'
    },
    status: 'Active Investment',
    description: 'This stunning modern villa offers luxurious living spaces with high-end finishes throughout. The property has been tokenized for fractional ownership, allowing investors to participate in this premium real estate opportunity with as little as $10.',
    features: [
      'Swimming Pool',
      'Smart Home System',
      'Gourmet Kitchen',
      'Home Theater',
      'Wine Cellar',
      'Outdoor Kitchen',
      'Fire Pit',
      'Three-Car Garage'
    ],
    tokenDetails: {
      totalTokens: 85000,
      availableTokens: 9350,
      tokenPrice: '$10',
      tokenSymbol: 'VILLA425',
      contractAddress: '0x1234...5678',
      blockchain: 'Ethereum'
    },
    financials: {
      grossRent: '$8,500/month',
      netRent: '$6,800/month',
      operatingExpenses: '$1,700/month',
      propertyTaxes: '$7,200/year',
      insurance: '$2,400/year',
      maintenance: '$3,600/year',
      expenses: {
        management: '8%',
        maintenance: '5%',
        insurance: '2%',
        property_tax: '1.2%'
      },
      projectedAppreciation: '4.5% annually'
    },
    yearBuilt: 2020,
    parkingSpaces: 3,
    lotSize: '0.5 acres',
    images: [
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80',
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80'
    ],
    agent: {
      name: 'John Doe',
      phone: '+1 (555) 123-4567',
      email: 'john@realestate.com',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&q=80'
    }
  },
  
  2: {
    id: 2,
    title: 'Luxury Penthouse',
    price: {
      usd: 1200000,
      eth: 600
    },
    location: 'Manhattan, NY',
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80',
    type: 'apartment',
    roi: '6.8%',
    metrics: {
      totalInvestors: 203,
      funded: '95%',
      minInvestment: '$10',
      monthlyIncome: '$680',
      appreciation: '5.2%',
      rentalYield: '6.1%',
      totalReturn: '9.8%'
    },
    status: 'Almost Funded',
    description: 'Exclusive penthouse in the heart of Manhattan with breathtaking city views. This luxury property offers premium amenities and is located in one of the most prestigious neighborhoods in New York City.',
    features: [
      'Doorman',
      'Gym',
      'Terrace',
      'City Views',
      'Concierge Service',
      'Rooftop Access',
      'Private Elevator',
      'High-End Appliances'
    ],
    tokenDetails: {
      totalTokens: 120000,
      availableTokens: 6000,
      tokenPrice: '$10',
      tokenSymbol: 'PENT600',
      contractAddress: '0x5678...9012',
      blockchain: 'Ethereum'
    },
    financials: {
      grossRent: '$12,000/month',
      netRent: '$9,600/month',
      operatingExpenses: '$2,400/month',
      propertyTaxes: '$18,000/year',
      insurance: '$3,600/year',
      maintenance: '$7,200/year',
      expenses: {
        management: '8%',
        maintenance: '4%',
        insurance: '2.5%',
        property_tax: '1.5%'
      },
      projectedAppreciation: '5.2% annually'
    },
    yearBuilt: 2018,
    parkingSpaces: 2,
    lotSize: 'Penthouse Floor',
    images: [
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80',
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80',
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&q=80'
    ],
    agent: {
      name: 'Sarah Johnson',
      phone: '+1 (555) 234-5678',
      email: 'sarah@luxuryrealty.com',
      image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&q=80'
    }
  },

  3: {
    id: 3,
    title: 'Waterfront Estate',
    price: {
      usd: 2100000,
      eth: 1050
    },
    location: 'Miami Beach, FL',
    image: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80',
    type: 'house',
    roi: '7.5%',
    metrics: {
      totalInvestors: 89,
      funded: '45%',
      minInvestment: '$10',
      monthlyIncome: '$1200',
      appreciation: '6.1%',
      rentalYield: '6.8%',
      totalReturn: '11.2%'
    },
    status: 'New Listing',
    description: 'Spectacular waterfront estate with private dock and panoramic ocean views. This luxury property offers the ultimate in coastal living with premium finishes and resort-style amenities.',
    features: [
      'Waterfront',
      'Private Dock',
      'Wine Cellar',
      'Ocean Views',
      'Private Beach Access',
      'Infinity Pool',
      'Guest House',
      'Boat Lift'
    ],
    tokenDetails: {
      totalTokens: 210000,
      availableTokens: 115500,
      tokenPrice: '$10',
      tokenSymbol: 'WATER1050',
      contractAddress: '0x9012...3456',
      blockchain: 'Ethereum'
    },
    financials: {
      grossRent: '$21,000/month',
      netRent: '$16,800/month',
      operatingExpenses: '$4,200/month',
      propertyTaxes: '$35,000/year',
      insurance: '$8,400/year',
      maintenance: '$12,000/year',
      expenses: {
        management: '7%',
        maintenance: '6%',
        insurance: '2%',
        property_tax: '1.7%'
      },
      projectedAppreciation: '6.1% annually'
    },
    yearBuilt: 2019,
    parkingSpaces: 4,
    lotSize: '1.2 acres',
    images: [
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80',
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80'
    ],
    agent: {
      name: 'Michael Chen',
      phone: '+1 (555) 345-6789',
      email: 'michael@waterfrontinvest.com',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80'
    }
  },

  4: {
    id: 4,
    title: 'Golden Tower - Premium Office Building',
    price: {
      usd: 3500000,
      eth: 1750
    },
    location: 'Downtown Los Angeles, CA',
    image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&q=80',
    type: 'commercial',
    roi: '8.2%',
    metrics: {
      totalInvestors: 256,
      funded: '78%',
      minInvestment: '$25',
      monthlyIncome: '$2100',
      appreciation: '7.8%',
      rentalYield: '8.5%',
      totalReturn: '12.8%'
    },
    status: '🏗️ New Building',
    description: 'A spectacular golden office tower with premium amenities and cutting-edge design for the modern business world. This commercial property offers exceptional returns and is located in the heart of downtown LA.',
    features: [
      'Smart Building Technology',
      '24/7 Security',
      'Premium Location',
      'High-End Tenants',
      'Rooftop Terrace',
      'Executive Conference Rooms',
      'Fitness Center',
      'Underground Parking'
    ],
    tokenDetails: {
      totalTokens: 350000,
      availableTokens: 77000,
      tokenPrice: '$10',
      tokenSymbol: 'GOLD1750',
      contractAddress: '0x3456...7890',
      blockchain: 'Ethereum'
    },
    financials: {
      grossRent: '$35,000/month',
      netRent: '$28,000/month',
      operatingExpenses: '$7,000/month',
      propertyTaxes: '$60,000/year',
      insurance: '$12,000/year',
      maintenance: '$18,000/year',
      expenses: {
        management: '6%',
        maintenance: '4%',
        insurance: '1.8%',
        property_tax: '1.8%'
      },
      projectedAppreciation: '7.8% annually'
    },
    yearBuilt: 2023,
    parkingSpaces: 50,
    lotSize: '2.5 acres',
    images: [
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&q=80',
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80',
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80'
    ],
    agent: {
      name: 'David Rodriguez',
      phone: '+1 (555) 456-7890',
      email: 'david@goldentowerinvest.com',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&q=80'
    },
    isSpecial: true
  }
};
