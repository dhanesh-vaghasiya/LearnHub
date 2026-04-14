export const RESOURCE_CATEGORIES = [
  'Programming',
  'Mathematics',
  'Artificial Intelligence',
  'Web Development',
  'Engineering',
  'Data Science',
  'Design',
  'Marketing',
  'Business',
  'Cybersecurity',
  'Other',
];

export const RESOURCE_TYPES = ['All', 'Free', 'Paid'];

export const DEFAULT_RESOURCE_IMAGE = '/static/images/resource-placeholder.svg';

export const DEFAULT_STATS = {
  total: 0,
  categories: [],
  types: {
    Free: 0,
    Paid: 0,
  },
  latest: null,
};