import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonicModule, ModalController } from '@ionic/angular';
import { Router, RouterModule } from '@angular/router';

import { Geolocation } from '@capacitor/geolocation';

import { DataService } from '../services/data';
import { Provider } from '../models/provider';

import { WeatherService, OpenWeatherRawResponse, WeatherViewModel } from '../services/weather.service';

type Category = 'Todos' | 'Mecánica' | 'Lavado' | 'Eléctrica' | 'Pintura';

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule, RouterModule],
})
export class Tab1Page implements OnInit {
  // --- BUSQUEDA / LISTADO ---
  query = '';
  loading = true;

  categories: Category[] = ['Todos', 'Mecánica', 'Lavado', 'Eléctrica', 'Pintura'];
  selectedCategory: Category = 'Todos';

  providers: Provider[] = [];
  filtered: Provider[] = [];

  skeletonItems = Array.from({ length: 6 });

  // --- CLIMA (API) ---
  weatherRaw?: OpenWeatherRawResponse;
  weatherVM?: WeatherViewModel;
  loadingWeather = false;
  errorWeather = '';
  locationLabel = 'Obteniendo ubicación...';

  private readonly fallbackLat = -33.4489;
  private readonly fallbackLon = -70.6693;

  // --- Toggle RAW (Paso 7) ---
  showRaw = false;

  constructor(
    private data: DataService,
    private router: Router,
    private modalCtrl: ModalController,
    private weatherService: WeatherService
  ) {}

  ngOnInit() {
    this.load();
    this.loadWeatherWithGeoFallback();
  }

  toggleRaw() {
    this.showRaw = !this.showRaw;
  }

  // ---------------------------
  // DATA / LISTADO
  // ---------------------------
  async load() {
    this.loading = true;

    // Simula carga “real”
    await new Promise((r) => setTimeout(r, 600));

    this.providers = this.data.getProviders();
    this.applyFilters();
    this.loading = false;
  }

  onSearchInput() {
    this.applyFilters();
  }

  clearSearch() {
    this.query = '';
    this.applyFilters();
  }

  selectCategory(cat: Category) {
    this.selectedCategory = cat;
    this.applyFilters();
  }

  tagsArray(p: Provider): string[] {
    if (!p.tags) return [];
    const tagsStr =
      typeof p.tags === 'string'
        ? p.tags
        : Array.isArray(p.tags)
        ? p.tags.join(',')
        : '';

    return tagsStr.split(',').map((x) => x.trim()).filter(Boolean);
  }

  applyFilters() {
    const q = this.query.trim().toLowerCase();

    this.filtered = this.providers.filter((p) => {
      const tagsText =
        (typeof p.tags === 'string'
          ? p.tags
          : Array.isArray(p.tags)
          ? p.tags.join(',')
          : '').toLowerCase();

      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.address.toLowerCase().includes(q) ||
        tagsText.includes(q) ||
        (p.services ?? []).some((s) => s.name.toLowerCase().includes(q));

      const matchesCategory =
        this.selectedCategory === 'Todos' ||
        (p.category ?? '').toLowerCase() === this.selectedCategory.toLowerCase();

      return matchesQuery && matchesCategory;
    });
  }

  openProvider(p: Provider) {
    this.router.navigate(['/pages/provider-detail', p.id]);
  }

  bookNow(p: Provider) {
    this.router.navigate(['/tabs/tab2'], { state: { providerId: p.id } });
  }

  async openFilters() {
    // Modal opcional (no requerido para esta entrega)
  }

  trackById(_: number, item: Provider) {
    return item.id;
  }

  // ---------------------------
  // CLIMA (GEO + FALLBACK)
  // ---------------------------
  async loadWeatherWithGeoFallback() {
    this.loadingWeather = true;
    this.errorWeather = '';
    this.locationLabel = 'Obteniendo ubicación...';

    try {
      const perm = await Geolocation.requestPermissions();

      const granted =
        (perm as any)?.location === 'granted' ||
        (perm as any)?.coarseLocation === 'granted';

      if (!granted) throw new Error('Permiso denegado');

      const pos = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10000,
      });

      const lat = pos.coords.latitude;
      const lon = pos.coords.longitude;

      this.locationLabel = `Tu ubicación (lat ${lat.toFixed(3)}, lon ${lon.toFixed(3)})`;

      this.weatherService.getCurrentWeatherByCoords(lat, lon).subscribe({
        next: (data) => {
          this.weatherRaw = data;
          this.weatherVM = this.weatherService.mapToViewModel(data);
          this.loadingWeather = false;
        },
        error: (err) => {
          console.error('Weather error (geo):', err);
          this.loadingWeather = false;
          this.errorWeather = 'No se pudo obtener el clima desde tu ubicación.';
        },
      });
    } catch (e) {
      this.locationLabel = 'Ubicación no disponible. Usando Santiago de Chile (fallback).';

      this.weatherService.getCurrentWeatherByCoords(this.fallbackLat, this.fallbackLon).subscribe({
        next: (data) => {
          this.weatherRaw = data;
          this.weatherVM = this.weatherService.mapToViewModel(data);
          this.loadingWeather = false;
        },
        error: (err) => {
          console.error('Weather error (fallback):', err);
          this.loadingWeather = false;
          this.errorWeather = 'No se pudo obtener el clima (ni con fallback). Revisa tu API Key.';
        },
      });
    }
  }
}
