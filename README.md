##  Generación de APK Android – Dificultades y soluciones

Durante la etapa final del proyecto fue necesario generar una **APK Android** a partir del proyecto Ionic + Angular. Este proceso presentó varios desafíos técnicos que son habituales en proyectos reales.

---

### 1. Comprensión del flujo Ionic → Capacitor → Android

**Dificultad**  
Inicialmente no era claro cómo un proyecto Ionic se transformaba en una aplicación Android instalable, ya que Ionic no genera directamente una APK.

**Solución**  
Se comprendió que Ionic utiliza **Capacitor** como puente entre la aplicación web y la plataforma nativa.  
El flujo correcto quedó definido como:


Ionic (web) → Capacitor → Proyecto Android → APK

Y se ejecutaron los comandos correspondientes:

ionic build
npx cap add android
npx cap sync android

2. Configuración del entorno Android en macOS

Dificultad
Para generar la APK fue necesario contar con herramientas que no forman parte del entorno web tradicional (Android SDK, Gradle, JDK).

Solución
Se instaló Android Studio, el cual incluye:

Android SDK

Herramientas de compilación

Emuladores

Configuración de Gradle

Esto permitió evitar configuraciones manuales complejas.

3. Diferencia entre APK Debug y APK Release

Dificultad
Existía confusión entre los distintos tipos de APK y cuál era el adecuado para entregar.

Solución
Se identificaron dos opciones:

APK Debug: rápida de generar, sin firma, ideal para evaluación académica.

APK Release: requiere firma (keystore), más cercana a un escenario de producción.

Para efectos del proyecto, se optó por generar una APK Debug desde Android Studio:

Build → Build Bundle(s) / APK(s) → Build APK(s)

4. Ubicación del archivo APK generado

Dificultad
El archivo APK se genera dentro de una ruta profunda del proyecto Android, lo que puede causar confusión.

Solución
Se identificó la ruta correcta:

android/app/build/outputs/apk/debug/app-debug.apk


Posteriormente, el archivo fue copiado a una carpeta dedicada dentro del repositorio:

releases/motokoapp-debug.apk


Esto permitió mantener el repositorio ordenado y facilitar la descarga del APK.

5. Inclusión del APK dentro del repositorio Git

Dificultad
Por defecto, los archivos .apk suelen estar excluidos por .gitignore, y además pueden ser pesados para GitHub.

Solución
Se creó una carpeta específica (/releases) y se ajustó el .gitignore para permitir el versionado del APK.
En caso de que el archivo superara el límite de tamaño, se consideró el uso de Git LFS.

6. Aprendizaje obtenido

La generación de la APK permitió comprender que:

El desarrollo mobile híbrido requiere manejar herramientas web y nativas.

La compilación final es una etapa crítica del proceso.

Documentar estos pasos es tan importante como el desarrollo mismo.

Este proceso acercó el proyecto a un escenario profesional real, más allá de una simple demostración visual.



