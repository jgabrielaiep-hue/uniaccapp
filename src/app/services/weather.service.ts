import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface OpenWeatherRawResponse {
  name: string;
  weather: Array<{ main: string; description: string; icon: string }>;
  main: { temp: number; humidity: number };
  wind: { speed: number };
}

export interface WeatherViewModel {
  city: string;
  tempC: number;
  description: string;
  main: string;
  windSpeed: number;
  humidity: number;
  iconUrl: string;
}

@Injectable({ providedIn: 'root' })
export class WeatherService {
  private readonly baseUrl = 'https://api.openweathermap.org/data/2.5/weather';

  // 
  private readonly apiKey = '73912d54d8cf27666910ac4a3c0b6ce5';

  constructor(private http: HttpClient) {}

  getCurrentWeatherByCoords(lat: number, lon: number): Observable<OpenWeatherRawResponse> {
    const url =
      `${this.baseUrl}?lat=${lat}&lon=${lon}` +
      `&units=metric&lang=es&appid=${this.apiKey}`;

    return this.http.get<OpenWeatherRawResponse>(url);
  }

  mapToViewModel(raw: OpenWeatherRawResponse): WeatherViewModel {
    const w = raw.weather && raw.weather.length > 0
      ? raw.weather[0]
      : { main: '', description: '', icon: '01d' };

    const icon = w.icon || '01d';

    return {
      city: raw.name || 'S/I',
      tempC: raw.main?.temp ?? 0,
      description: w.description || '',
      main: w.main || '',
      windSpeed: raw.wind?.speed ?? 0,
      humidity: raw.main?.humidity ?? 0,
      iconUrl: `https://openweathermap.org/img/wn/${icon}@2x.png`,
    };
  }
}
