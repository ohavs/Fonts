import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// Signing: CI passes env vars; local builds read keystore.properties (gitignored).
val local = Properties().apply { rootProject.file("keystore.properties").takeIf { it.exists() }?.inputStream()?.use { load(it) } }
fun secret(env: String, key: String): String? = System.getenv(env)?.takeIf { it.isNotBlank() } ?: local.getProperty(key)

// versionCode = CI run number. The app compares it with the latest release to update itself.
val build = (System.getenv("BUILD_NUMBER") ?: "1").toInt()

// LAB=1: the shipped build for the virtual phone, with page debugging and updates from the lab's own server.
val lab = System.getenv("LAB") == "1"

android {
    namespace = "com.ohav.fonts"
    compileSdk = 36
    buildToolsVersion = "36.0.0"
    defaultConfig {
        applicationId = "com.ohav.fonts"
        minSdk = 29
        targetSdk = 35
        versionCode = build
        versionName = "1.0.$build"
        buildConfigField("String", "REPO", "\"${System.getenv("GITHUB_REPOSITORY") ?: "ohavs/Fonts"}\"")
        buildConfigField("String", "API", if (lab) "\"http://localhost:8099\"" else "\"https://api.github.com\"")
        buildConfigField("boolean", "LAB", "$lab")
        manifestPlaceholders["cleartext"] = "$lab"
    }
    signingConfigs {
        create("release") {
            secret("KEYSTORE_FILE", "storeFile")?.let {
                storeFile = rootProject.file(it)
                storePassword = secret("KEYSTORE_PASSWORD", "storePassword")
                keyAlias = "fonts"
                keyPassword = secret("KEYSTORE_PASSWORD", "storePassword")
            }
        }
    }
    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            signingConfig = signingConfigs.getByName(if (lab) "debug" else "release")
        }
    }
    // the built page (npm run build) travels inside the app
    sourceSets["main"].assets.srcDir(layout.buildDirectory.dir("web"))
    androidResources { noCompress += listOf("wasm", "woff2") }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
    kotlin { compilerOptions { jvmTarget = org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17 } }
    buildFeatures { buildConfig = true }
}

val copyWeb = tasks.register<Sync>("copyWeb") {
    from(rootProject.file("../dist")) { exclude("sw.js", "manifest.webmanifest", "icon*") }
    into(layout.buildDirectory.dir("web/www"))
    doFirst { check(rootProject.file("../dist/index.html").exists()) { "Run npm run build first" } }
}
tasks.named("preBuild") { dependsOn(copyWeb) }

dependencies {
    implementation("androidx.activity:activity-ktx:1.10.1")
    implementation("androidx.webkit:webkit:1.14.0")
    implementation("androidx.core:core-ktx:1.16.0")
}
