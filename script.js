/*
  This is just a sample project for my Git crash course. It doesn't do anything.
*/
const STORAGE_KEY = 'somaliland-community-reports';
const SERVICE_KEY = 'somaliland-services';

console.log('Task Tracker Running...');
const defaultReports = [
  {
    id: crypto.randomUUID(),
    reporter: 'Ismail Ali',
    district: 'Borama',
    region: 'Awdal',
    need: 'Child immunization outreach',
    service: 'Borama Health Center',
    urgency: 'normal',
    notes: 'Families need updated vaccination schedules.',
    timestamp: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    reporter: 'Asha Yusuf',
    district: 'Hargeisa',
    region: 'Maroodi Jeex',
    need: 'Maternal care transport',
    service: '',
    urgency: 'urgent',
    notes: 'Need vehicle support for late-night referrals.',
    timestamp: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    reporter: 'Hassan Noor',
    district: 'Las Anod',
    region: 'Sool',
    need: 'Mobile clinic visit',
    service: 'Quarterly outreach team',
    urgency: 'normal',
    notes: 'Residents request more frequent checkups.',
    timestamp: new Date().toISOString(),
  },
];

const defaultServices = [
  {
    name: 'Gabilay Maternal Clinic',
    region: 'Maroodi Jeex',
    contact: '+252 63 444 2233',
    focus: 'Maternal & newborn care',
  },
  {
    name: 'Berbera Mobile Health Unit',
    region: 'Sahil',
    contact: '+252 63 555 1490',
    focus: 'Mobile checkups and vaccination',
  },
];

const healthTips = [
  'Remind mothers to attend at least four antenatal visits for healthy deliveries.',
  'Encourage clean water storage to reduce diarrheal disease during dry months.',
  'Share simple handwashing stations in schools to prevent infections.',
  'Promote iron-rich foods like beans and leafy greens to address anemia.',
  'Coordinate community health workers to follow up on newborn checkups.',
];

const reportCountEl = document.getElementById('report-count');
const urgentCountEl = document.getElementById('urgent-count');
const districtCountEl = document.getElementById('district-count');
const reportsEl = document.getElementById('reports');
const reportForm = document.getElementById('report-form');
const formHelper = document.getElementById('form-helper');
const regionFilter = document.getElementById('region-filter');
const urgencyFilter = document.getElementById('urgency-filter');
const reportFilterCount = document.getElementById('report-filter-count');
const topNeedsEl = document.getElementById('top-needs');
const readinessScoreEl = document.getElementById('readiness-score');
const readinessBarEl = document.getElementById('readiness-bar');
const healthTipEl = document.getElementById('health-tip');
const newTipBtn = document.getElementById('new-tip');
const serviceListEl = document.getElementById('service-list');
const addServiceBtn = document.getElementById('add-service');

const state = {
  reports: [],
  services: [],
};

const sanitize = (value) => value.replace(/[<>]/g, '').trim();

const loadData = () => {
  const storedReports = JSON.parse(localStorage.getItem(STORAGE_KEY));
  const storedServices = JSON.parse(localStorage.getItem(SERVICE_KEY));
  state.reports = Array.isArray(storedReports) ? storedReports : defaultReports;
  state.services = Array.isArray(storedServices) ? storedServices : defaultServices;
};

const saveReports = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.reports));
};

const saveServices = () => {
  localStorage.setItem(SERVICE_KEY, JSON.stringify(state.services));
};

const updateCounters = (filteredReports) => {
  reportCountEl.textContent = filteredReports.length.toString();
  urgentCountEl.textContent = filteredReports
    .filter((report) => report.urgency === 'urgent')
    .length.toString();
  const districts = new Set(filteredReports.map((report) => report.district));
  districtCountEl.textContent = districts.size.toString();
};

const updateTopNeeds = (filteredReports) => {
  const counts = filteredReports.reduce((acc, report) => {
    acc[report.need] = (acc[report.need] || 0) + 1;
    return acc;
  }, {});
  const sorted = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);
  topNeedsEl.innerHTML = '';
  sorted.forEach(([need, count]) => {
    const li = document.createElement('li');
    const nameSpan = document.createElement('span');
    const countSpan = document.createElement('span');
    nameSpan.textContent = need;
    countSpan.textContent = count;
    li.append(nameSpan, countSpan);
    topNeedsEl.appendChild(li);
  });
};

const updateReadiness = (filteredReports) => {
  if (filteredReports.length === 0) {
    readinessScoreEl.textContent = '0%';
    readinessBarEl.style.width = '0%';
    return;
  }
  const withService = filteredReports.filter((report) => report.service).length;
  const score = Math.round((withService / filteredReports.length) * 100);
  readinessScoreEl.textContent = `${score}%`;
  readinessBarEl.style.width = `${score}%`;
};

const renderReports = () => {
  const regionValue = regionFilter.value;
  const urgencyValue = urgencyFilter.value;
  const filtered = state.reports.filter((report) => {
    const regionMatch = regionValue === 'all' || report.region === regionValue;
    const urgencyMatch = urgencyValue === 'all' || report.urgency === urgencyValue;
    return regionMatch && urgencyMatch;
  });

  reportsEl.innerHTML = '';
  filtered
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, 6)
    .forEach((report) => {
      const wrapper = document.createElement('article');
      wrapper.className = 'report-item';

      const title = document.createElement('h4');
      title.textContent = report.need;

      const meta = document.createElement('div');
      meta.className = 'report-meta';

      const badge = document.createElement('span');
      badge.className = `badge ${report.urgency}`;
      badge.textContent = report.urgency === 'urgent' ? 'Urgent' : 'Normal';

      const district = document.createElement('span');
      district.textContent = `${report.district}, ${report.region}`;

      const reporter = document.createElement('span');
      reporter.textContent = `Reporter: ${report.reporter}`;

      meta.append(badge, district, reporter);

      const service = document.createElement('p');
      service.textContent = report.service
        ? `Service: ${report.service}`
        : 'Service: Not yet assigned';

      const notes = document.createElement('p');
      notes.textContent = report.notes || 'Notes: None shared.';

      wrapper.append(title, meta, service, notes);
      reportsEl.appendChild(wrapper);
    });

  reportFilterCount.textContent = `${filtered.length} matching reports`;
  updateCounters(filtered);
  updateTopNeeds(filtered);
  updateReadiness(filtered);
};

const renderServices = () => {
  serviceListEl.innerHTML = '';
  state.services.forEach((service) => {
    const li = document.createElement('li');
    li.className = 'service-item';

    const name = document.createElement('h4');
    name.textContent = service.name;
    const region = document.createElement('p');
    region.textContent = `Region: ${service.region}`;
    const focus = document.createElement('p');
    focus.textContent = `Focus: ${service.focus}`;
    const contact = document.createElement('p');
    contact.textContent = `Contact: ${service.contact}`;

    li.append(name, region, focus, contact);
    serviceListEl.appendChild(li);
  });
};

const populateRegions = () => {
  const regions = Array.from(new Set(state.reports.map((report) => report.region)));
  regionFilter.innerHTML = '<option value="all">All regions</option>';
  regions.forEach((region) => {
    const option = document.createElement('option');
    option.value = region;
    option.textContent = region;
    regionFilter.appendChild(option);
  });
};

const setHealthTip = () => {
  const tip = healthTips[Math.floor(Math.random() * healthTips.length)];
  healthTipEl.textContent = tip;
};

reportForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(reportForm);
  const reporter = sanitize(formData.get('reporter') || '');
  const district = sanitize(formData.get('district') || '');
  const region = sanitize(formData.get('region') || '');
  const need = sanitize(formData.get('need') || '');
  const service = sanitize(formData.get('service') || '');
  const urgency = sanitize(formData.get('urgency') || 'normal');
  const notes = sanitize(formData.get('notes') || '');

  if (!reporter || !district || !region || !need) {
    formHelper.textContent = 'Please complete all required fields.';
    formHelper.style.color = '#f97316';
    return;
  }

  const newReport = {
    id: crypto.randomUUID(),
    reporter,
    district,
    region,
    need,
    service,
    urgency,
    notes,
    timestamp: new Date().toISOString(),
  };

  state.reports.unshift(newReport);
  saveReports();
  reportForm.reset();
  formHelper.textContent = 'Report saved locally. Thank you for sharing.';
  formHelper.style.color = '#16a34a';
  populateRegions();
  renderReports();
});

regionFilter.addEventListener('change', renderReports);
urgencyFilter.addEventListener('change', renderReports);

newTipBtn.addEventListener('click', setHealthTip);

addServiceBtn.addEventListener('click', () => {
  state.services.push({
    name: 'Community Health Workers Network',
    region: 'Togdheer',
    contact: '+252 63 555 9981',
    focus: 'Home visits and health education',
  });
  saveServices();
  renderServices();
});

document.querySelectorAll('[data-scroll]').forEach((button) => {
  button.addEventListener('click', () => {
    const target = document.querySelector(button.dataset.scroll);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

loadData();
setHealthTip();
populateRegions();
renderReports();
renderServices();