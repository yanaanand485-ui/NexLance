import { http, HttpResponse } from 'msw';
import { PROJECTS, FREELANCERS, SERVICES } from '../../data/mockData';

let mockProjectsStore = [...PROJECTS];

export const resetMockProjectsStore = () => {
  mockProjectsStore = [...PROJECTS];
};

export const mockDummyPosts = [
  {
    id: 101,
    userId: 1,
    title: 'Enterprise SaaS Analytics Portal',
    body: 'Build a real-time analytics dashboard with React and REST API integration.',
    tags: ['react', 'typescript', 'analytics'],
    reactions: { likes: 12 },
  },
  {
    id: 102,
    userId: 2,
    title: 'AI Customer Support Triage Workflow',
    body: 'Create an automated ticket classification interface and Node.js backend.',
    tags: ['nodejs', 'javascript', 'ai'],
    reactions: { likes: 8 },
  },
];

export const mockDummyUsers = [
  {
    id: 1,
    firstName: 'Emma',
    lastName: 'Watson',
    email: 'emma.watson@example.com',
    phone: '+1 555-0101',
    image: 'https://dummyjson.com/icon/emmaj/128',
    company: {
      title: 'Senior Frontend Engineer',
      name: 'CloudScale Inc',
      department: 'Engineering',
    },
    address: {
      city: 'Austin',
      country: 'USA',
    },
  },
  {
    id: 2,
    firstName: 'Liam',
    lastName: 'Patel',
    email: 'liam.patel@example.com',
    phone: '+1 555-0102',
    image: 'https://dummyjson.com/icon/liamp/128',
    company: {
      title: 'Full Stack Architect',
      name: 'FinTech Core',
      department: 'Platform',
    },
    address: {
      city: 'Seattle',
      country: 'USA',
    },
  },
  {
    id: 3,
    firstName: 'Noah',
    lastName: 'Kim',
    email: 'noah.kim@example.com',
    phone: '+1 555-0103',
    image: 'https://dummyjson.com/icon/noahk/128',
    company: {
      title: 'Backend Systems Developer',
      name: 'DataMesh Labs',
      department: 'Infrastructure',
    },
    address: {
      city: 'New York',
      country: 'USA',
    },
  },
];

export const handlers = [
  http.get('http://localhost:3002/projects', () => {
    return HttpResponse.json(mockProjectsStore, { status: 200 });
  }),

  http.post('http://localhost:3002/projects', async ({ request }) => {
    const data = await request.json();
    const created = {
      id: data.id || `proj-${Date.now()}`,
      applicantsCount: 0,
      postedAgo: 'Just now',
      status: 'Open',
      matchScore: 95,
      ...data,
    };
    mockProjectsStore = [created, ...mockProjectsStore];
    return HttpResponse.json(created, { status: 201 });
  }),

  http.get('http://localhost:3002/freelancers', () => {
    return HttpResponse.json(FREELANCERS, { status: 200 });
  }),

  http.get('http://localhost:3002/services', () => {
    return HttpResponse.json(SERVICES, { status: 200 });
  }),

  http.get('http://localhost:3002/users', () => {
    return HttpResponse.json([], { status: 200 });
  }),

  http.get('http://localhost:3002/applications', () => {
    return HttpResponse.json([], { status: 200 });
  }),

  http.post('http://localhost:3002/applications', async ({ request }) => {
    const data = await request.json();
    return HttpResponse.json({ id: `app-${Date.now()}`, ...data }, { status: 201 });
  }),

  http.get('*/api/projects', () => {
    return HttpResponse.json(mockProjectsStore, { status: 200 });
  }),

  http.post('*/api/projects', async ({ request }) => {
    const data = await request.json();
    const created = {
      id: data.id || `proj-${Date.now()}`,
      applicantsCount: 0,
      postedAgo: 'Just now',
      status: 'Open',
      matchScore: 95,
      ...data,
    };
    mockProjectsStore = [created, ...mockProjectsStore];
    return HttpResponse.json({ success: true, project: created }, { status: 201 });
  }),

  http.get('*/api/freelancers', () => {
    return HttpResponse.json(FREELANCERS, { status: 200 });
  }),

  http.get('*/api/services', () => {
    return HttpResponse.json(SERVICES, { status: 200 });
  }),

  http.get('*/api/health', () => {
    return HttpResponse.json(
      {
        status: 'online',
        service: 'NexLance REST API',
        activeProjectsCount: mockProjectsStore.length,
        timestamp: new Date().toISOString(),
      },
      { status: 200 }
    );
  }),

  http.get('https://dummyjson.com/posts', () => {
    return HttpResponse.json({ posts: mockDummyPosts }, { status: 200 });
  }),

  http.get('https://dummyjson.com/users', () => {
    return HttpResponse.json({ users: mockDummyUsers }, { status: 200 });
  }),
];
