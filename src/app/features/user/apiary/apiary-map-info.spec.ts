import { Apiary } from '../../../core/models/apiary.model';
import { apiaryInfoContent } from './apiary-map-info';

const apiary = (over: Partial<Apiary>): Apiary =>
  ({ id: 1, name: 'North Field', hivesNumber: 3, location: 'Tripoli', dateEstablished: '2024-05-01', ...over }) as Apiary;

describe('apiaryInfoContent', () => {
  it('shows the name, the hive count, the location and the date', () => {
    const el = apiaryInfoContent(apiary({}), document);

    expect(el.className).toBe('am-info');
    expect(el.querySelector('.am-info__name')?.textContent).toBe('North Field');
    expect(el.querySelector('.am-info__hives')?.textContent).toBe('3 hives');
    expect(el.querySelector('.am-info__location')?.textContent).toBe('Tripoli');
    expect(el.querySelector('.am-info__date')?.textContent).toBe('Est. 2024-05-01');
  });

  it('says "1 hive" and leaves out an empty location and date', () => {
    const el = apiaryInfoContent(apiary({ hivesNumber: 1, location: '', dateEstablished: '' }), document);

    expect(el.querySelector('.am-info__hives')?.textContent).toBe('1 hive');
    expect(el.querySelector('.am-info__location')).toBeNull();
    expect(el.querySelector('.am-info__date')).toBeNull();
  });

  it('keeps markup in a name or a location as text', () => {
    const name = '<img src=x onerror="window.__xss = 1">';
    const location = '<script>window.__xss = 1</script><b>bold</b>';
    const el = apiaryInfoContent(apiary({ name, location }), document);

    expect(el.querySelector('img')).toBeNull();
    expect(el.querySelector('script')).toBeNull();
    expect(el.querySelector('b')).toBeNull();
    expect(el.querySelector('.am-info__name')?.textContent).toBe(name);
    expect(el.querySelector('.am-info__location')?.textContent).toBe(location);
    expect(el.children.length).toBe(4);
  });
});
