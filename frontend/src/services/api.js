/**
 * NexLance API Service Layer
 *
 * Connects to JSON Server (http://localhost:3002) as the primary REST API backend,
 * falling back seamlessly to Vite's /api middleware and local mockData when offline.
 * Also fetches live external data from DummyJSON.
 */

import { PROJECTS, FREELANCERS, SERVICES } from '../data/mockData';
import { DUMMY_JSON_USERS_URL, transformDummyUser } from './dummyJsonApi';

const JSON_SERVER_URL = import.meta.env.VITE_JSON_SERVER_URL || 'http://localhost:3002';
const API_BASE_URL = '/api';
const EXTERNAL_API_URL = 'https://dummyjson.com/posts?limit=3';

async function fetchJsonWithFallback(resourcePath, fallbackData) {
  // 1. Try JSON Server (http://localhost:3002/<resource>)
  try {
    const jsonServerRes = await fetch(`${JSON_SERVER_URL}/${resourcePath}`, {
      method: 'GET',
      cache: 'no-store',
      headers: { Accept: 'application/json' }
    });
    if (jsonServerRes.ok) {
      return await jsonServerRes.json();
    }
  } catch (err) {
    console.warn(`JSON Server /${resourcePath} unavailable, trying Vite API:`, err.message);
  }

  // 2. Fallback to Vite built-in /api/<resource>
  try {
    const response = await fetch(`${API_BASE_URL}/${resourcePath}`, {
      method: 'GET',
      headers: { Accept: 'application/json' }
    });
    if (response.ok) {
      return await response.json();
    }
  } catch (err) {
    console.warn(`NexLance API /api/${resourcePath} unavailable, using fallback data:`, err.message);
  }

  // 3. Final offline fallback to local mockData
  return fallbackData;
}

export const api = {
  /**
   * Fetches projects from JSON Server (/projects) with fallback & enriches with live public API data
   */
  async getProjects() {
    const internalProjects = await fetchJsonWithFallback('projects', PROJECTS);

    // Fetch live public external data from DummyJSON
    let externalProjects = [];
    try {
      const extResponse = await fetch(EXTERNAL_API_URL, {
        headers: { Accept: 'application/json' }
      });
      if (extResponse.ok) {
        const extData = await extResponse.json();
        const posts = extData.posts || [];

        externalProjects = posts.map((post) => {
          const tags = post.tags && post.tags.length > 0 ? post.tags : ['React', 'JavaScript', 'FullStack'];
          const skillList = tags.map((t) => t.charAt(0).toUpperCase() + t.slice(1));

          return {
            id: `ext-api-${post.id}`,
            title: post.title.length > 55 ? `${post.title.slice(0, 55)}...` : post.title,
            badge: 'Live Public API',
            client: {
              name: `Global Enterprise Client #${post.userId}`,
              avatar: `https://dummyjson.com/icon/${post.userId}/128`,
              rating: 4.9,
              spent: '$32,000+',
              verifiedPayment: true,
              country: 'United States'
            },
            budget: '₹95,000 – ₹1,60,000 ($1,200 – $2,000)',
            budgetType: 'Fixed Price',
            deadline: '3 weeks',
            deadlineDate: 'Nov 15, 2026',
            experienceLevel: 'Senior / Expert',
            category: 'Web Development',
            matchScore: 94,
            requiredSkills: skillList.length > 0 ? skillList : ['React', 'Node.js', 'API Integration'],
            verifiedSkillsRequired: ['React'],
            applicantsCount: post.reactions?.likes || 6,
            description: post.body,
            scopePoints: [
              'Build modern responsive frontend components and integrate real-time REST API feeds',
              'Implement secure token-based user verification and state management',
              'Achieve >95 Lighthouse performance and accessibility benchmarks'
            ],
            whyMatchReasons: [
              '✓ Live Public API Feed (dummyjson.com/posts)',
              '✓ Verified skills match client criteria',
              '✓ 98% positive client feedback on previous contracts'
            ],
            postedAgo: 'Live API Feed',
            status: 'Open',
            isExternalApi: true
          };
        });
      }
    } catch (extErr) {
      console.warn('External public API fetch skipped:', extErr.message);
    }

    return [...internalProjects, ...externalProjects];
  },

  /**
   * Posts a new project via HTTP POST to JSON Server (/projects), falling back to /api/projects
   */
  async createProject(projectData) {
    try {
      const jsonServerRes = await fetch(`${JSON_SERVER_URL}/projects`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(projectData)
      });

      if (jsonServerRes.ok) {
        const created = await jsonServerRes.json();
        return created.project || created || projectData;
      }
    } catch (err) {
      console.warn('POST JSON Server /projects failed, trying Vite API:', err.message);
    }

    try {
      const response = await fetch(`${API_BASE_URL}/projects`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(projectData)
      });

      if (response.ok) {
        const result = await response.json();
        return result.project || projectData;
      }
    } catch (err) {
      console.warn('POST /api/projects failed, processing locally:', err.message);
    }

    return {
      id: `proj-${Date.now()}`,
      applicantsCount: 0,
      postedAgo: 'Just now',
      status: 'Open',
      ...projectData
    };
  },

  /**
   * Fetches freelancers from JSON Server (/freelancers) with fallback
   */
  async getFreelancers() {
    return fetchJsonWithFallback('freelancers', FREELANCERS);
  },

  /**
   * Fetches marketplace services from JSON Server (/services) with fallback
   */
  async getServices() {
    return fetchJsonWithFallback('services', SERVICES);
  },

  /**
   * Fetches project applications from JSON Server (/applications)
   */
  async getApplications() {
    return fetchJsonWithFallback('applications', []);
  },

  /**
   * Fetches registered/demo users from JSON Server (/users)
   */
  async getUsers() {
    return fetchJsonWithFallback('users', []);
  },

  /**
   * Submits a project application to JSON Server (/applications)
   */
  async createApplication(applicationData) {
    try {
      const response = await fetch(`${JSON_SERVER_URL}/applications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(applicationData)
      });
      if (response.ok) {
        return await response.json();
      }
    } catch (err) {
      console.warn('POST JSON Server /applications skipped:', err.message);
    }
    return applicationData;
  },

  /**
   * Fetches DummyJSON users using .then() / .catch()
   */
  getDummyJsonUsers() {
    return fetch(DUMMY_JSON_USERS_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load users: ${res.status}`);
        return res.json();
      })
      .then((data) => ({
        success: true,
        users: (data.users || []).map(transformDummyUser)
      }))
      .catch((err) => {
        console.error('API Error:', err);
        return { success: false, error: err.message, users: [] };
      });
  }
};

export { DUMMY_JSON_USERS_URL, transformDummyUser } from './dummyJsonApi';
