export interface AdministrativeLevel {
  id: string;
  name: string;
  level: 'country' | 'state' | 'district' | 'ward' | 'panchayat';
  parentId?: string;
  coordinates?: {
    lat: number;
    lng: number;
    bounds?: any;
  };
  issueCount?: number;
  children?: AdministrativeLevel[];
}

export const indiaAdministrativeData: AdministrativeLevel = {
  id: 'india',
  name: 'India',
  level: 'country',
  coordinates: { lat: 20.5937, lng: 78.9629 },
  issueCount: 0,
  children: [
    {
      id: 'maharashtra',
      name: 'Maharashtra',
      level: 'state',
      parentId: 'india',
      coordinates: { lat: 19.7515, lng: 75.7139 },
      issueCount: 0,
      children: [
        {
          id: 'mumbai',
          name: 'Mumbai',
          level: 'district',
          parentId: 'maharashtra',
          coordinates: { lat: 19.0760, lng: 72.8777 },
          issueCount: 0,
          children: [
            {
              id: 'ward12',
              name: 'Ward 12',
              level: 'ward',
              parentId: 'mumbai',
              coordinates: { lat: 19.0596, lng: 72.8295 },
              issueCount: 0,
              children: [
                {
                  id: 'bandra_east',
                  name: 'Bandra East',
                  level: 'panchayat',
                  parentId: 'ward12',
                  coordinates: { lat: 19.0596, lng: 72.8295 },
                  issueCount: 0,
                }
              ]
            },
            {
              id: 'ward13',
              name: 'Ward 13',
              level: 'ward',
              parentId: 'mumbai',
              coordinates: { lat: 19.0648, lng: 72.8342 },
              issueCount: 0,
              children: [
                {
                  id: 'bandra_west',
                  name: 'Bandra West',
                  level: 'panchayat',
                  parentId: 'ward13',
                  coordinates: { lat: 19.0648, lng: 72.8342 },
                  issueCount: 0,
                }
              ]
            }
          ]
        },
        {
          id: 'pune',
          name: 'Pune',
          level: 'district',
          parentId: 'maharashtra',
          coordinates: { lat: 18.5204, lng: 73.8567 },
          issueCount: 0,
          children: []
        }
      ]
    },
    {
      id: 'karnataka',
      name: 'Karnataka',
      level: 'state',
      parentId: 'india',
      coordinates: { lat: 15.3173, lng: 75.7139 },
      issueCount: 0,
      children: [
        {
          id: 'bangalore',
          name: 'Bangalore',
          level: 'district',
          parentId: 'karnataka',
          coordinates: { lat: 12.9716, lng: 77.5946 },
          issueCount: 0,
          children: []
        }
      ]
    }
  ]
};

export const getAdministrativeLevel = (id: string): AdministrativeLevel | undefined => {
  const search = (level: AdministrativeLevel): AdministrativeLevel | undefined => {
    if (level.id === id) return level;
    
    if (level.children) {
      for (const child of level.children) {
        const result = search(child);
        if (result) return result;
      }
    }
    
    return undefined;
  };
  
  return search(indiaAdministrativeData);
};

export const getChildrenOfLevel = (parentId: string): AdministrativeLevel[] => {
  const parent = getAdministrativeLevel(parentId);
  return parent?.children || [];
};

export const getAllLevelsOfType = (levelType: AdministrativeLevel['level']): AdministrativeLevel[] => {
  const results: AdministrativeLevel[] = [];
  
  const search = (level: AdministrativeLevel) => {
    if (level.level === levelType) {
      results.push(level);
    }
    
    if (level.children) {
      level.children.forEach(search);
    }
  };
  
  search(indiaAdministrativeData);
  return results;
};

export const getPathToLevel = (id: string): AdministrativeLevel[] => {
  const path: AdministrativeLevel[] = [];
  
  const search = (level: AdministrativeLevel, currentPath: AdministrativeLevel[]): boolean => {
    const newPath = [...currentPath, level];
    
    if (level.id === id) {
      path.push(...newPath);
      return true;
    }
    
    if (level.children) {
      for (const child of level.children) {
        if (search(child, newPath)) {
          return true;
        }
      }
    }
    
    return false;
  };
  
  search(indiaAdministrativeData, []);
  return path;
};
