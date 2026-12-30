import { Component, DestroyRef, effect, ElementRef, inject, OnInit, signal, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { GoogleMapsLoaderService } from '../../../core/services/google-maps-loader.service';
import { ApiariesActions } from '../../../store/apiaries/apiaries.actions';
import { selectAllApiaries } from '../../../store/apiaries/apiaries.selectors';
import { Apiary } from '../../../core/models/apiary.model';
import { apiaryInfoContent } from './apiary-map-info';

@Component({
  selector: 'app-apiary-map',
  standalone: true,
  imports: [],
  templateUrl: './apiary-map.html',
  styleUrl: './apiary-map.scss',
})
export class ApiaryMapComponent implements OnInit {
  private store      = inject(Store);
  private router     = inject(Router);
  private mapsLoader = inject(GoogleMapsLoaderService);
  private destroyRef = inject(DestroyRef);

  @ViewChild('mapEl', { static: true }) mapEl!: ElementRef<HTMLDivElement>;

  private apiaries   = this.store.selectSignal(selectAllApiaries);
  private mapReady   = signal(false);
  viewReady          = signal(false);

  private map: google.maps.Map | null = null;
  private infoWindow: google.maps.InfoWindow | null = null;
  private markers: google.maps.Marker[] = [];
  private alive = true;

  constructor() {
    this.destroyRef.onDestroy(() => (this.alive = false));

    // Init map once DOM + Maps API are both ready
    effect(() => {
      if (!this.viewReady() || !this.mapsLoader.mapsLoaded()) return;
      if (this.mapReady()) return;
      this.initMap();
    });

    // Re-render markers whenever apiaries data changes (after map is ready)
    effect(() => {
      const apiaries = this.apiaries();
      if (!this.mapReady()) return;
      this.renderMarkers(apiaries);
    });
  }

  ngOnInit(): void {
    this.store.dispatch(ApiariesActions.load());
    this.mapsLoader.load();
    this.viewReady.set(true);
  }

  /**
   * Google Maps paints for the size its container had when it was created. The
   * effect that gets here runs before the page has finished laying out — the
   * frame is `height: 100%` of a column that is not measured yet — so the map
   * was built into a box of zero height and stayed a grey rectangle until a
   * window resize told it to look again. Wait for the frame to have a size, and
   * keep watching it: collapsing and reopening the sidebar changes it too.
   */
  private initMap(): void {
    const frame = this.mapEl.nativeElement;

    if (!frame.clientHeight || !frame.clientWidth) {
      this.retryWhenSized();
      return;
    }

    this.map = new google.maps.Map(frame, {
      center: { lat: 37.9838, lng: 23.7275 },
      zoom: 6,
      mapTypeId: 'roadmap',
      streetViewControl: false,
      fullscreenControl: false,
    });
    this.infoWindow = new google.maps.InfoWindow();
    this.mapReady.set(true);

    new ResizeObserver(() => this.renderMarkers(this.apiaries())).observe(frame);
  }

  /**
   * `requestAnimationFrame` is the cheap way to wait for the next layout, but it
   * does not fire while the document is hidden — open the map in a background
   * tab and the retry above never ran, so the map was never built and the page
   * stayed an empty frame after the tab was brought forward. Wait for the next
   * frame *or* for the tab to be shown, whichever comes first.
   */
  private retryWhenSized(): void {
    const retry = () => {
      document.removeEventListener('visibilitychange', retry);
      if (this.alive && !this.mapReady()) this.initMap();
    };

    requestAnimationFrame(retry);
    document.addEventListener('visibilitychange', retry);
  }

  private renderMarkers(apiaries: Apiary[]): void {
    if (!this.map) return;

    this.markers.forEach(m => m.setMap(null));
    this.markers = [];

    const bounds = new google.maps.LatLngBounds();
    let hasValidCoords = false;

    apiaries.forEach(apiary => {
      if (!apiary.latitude || !apiary.longitude) return;

      const position = { lat: apiary.latitude, lng: apiary.longitude };
      bounds.extend(position);
      hasValidCoords = true;

      const marker = new google.maps.Marker({
        position,
        map: this.map!,
        title: apiary.name,
      });
      this.markers.push(marker);

      marker.addListener('click', () => {
        this.infoWindow!.setContent(apiaryInfoContent(apiary, document, a => this.router.navigate(['/user/apiary', a.id])));
        this.infoWindow!.open(this.map!, marker);
      });
    });

    if (hasValidCoords && this.markers.length > 1) {
      this.map.fitBounds(bounds);
    } else if (hasValidCoords) {
      this.map.setCenter(bounds.getCenter());
      this.map.setZoom(12);
    }
  }
}
