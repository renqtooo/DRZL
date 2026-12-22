const { withAppBuildGradle, withGradleProperties } = require('expo/config-plugins');

// Sign release builds with the production keystore supplied through environment
// variables (GitHub Secrets in CI). No secret material lives in the repository.
const RELEASE_SIGNING = `        release {
            if (System.getenv("ANDROID_KEYSTORE_PATH")) {
                storeFile file(System.getenv("ANDROID_KEYSTORE_PATH"))
                storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD")
                keyAlias System.getenv("ANDROID_KEY_ALIAS")
                keyPassword System.getenv("ANDROID_KEY_PASSWORD")
            }
        }
`;

module.exports = function withAndroidReleaseSigning(config) {
  const signed = withAppBuildGradle(config, cfg => {
    if (cfg.modResults.language !== 'groovy') {
      throw new Error('Android release signing plugin requires a Groovy build.gradle.');
    }
    let gradle = cfg.modResults.contents;
    if (gradle.includes('signingConfigs.release')) {
      return cfg;
    }
    if (!/signingConfigs\s*\{/.test(gradle) || !gradle.includes('buildTypes {')) {
      throw new Error('Unexpected android/app/build.gradle: signingConfigs or buildTypes missing.');
    }
    gradle = gradle.replace(/signingConfigs\s*\{/, match => `${match}\n${RELEASE_SIGNING}`);
    const buildTypesIndex = gradle.indexOf('buildTypes {');
    const head = gradle.slice(0, buildTypesIndex);
    let tail = gradle.slice(buildTypesIndex);
    const releasePattern = /(release\s*\{[\s\S]*?)signingConfig signingConfigs\.debug/;
    if (!releasePattern.test(tail)) {
      throw new Error('Unexpected release buildType in android/app/build.gradle.');
    }
    tail = tail.replace(releasePattern, '$1signingConfig signingConfigs.release');
    cfg.modResults.contents = head + tail;
    return cfg;
  });
  return withGradleProperties(signed, cfg => {
    const optimizations = {
      'android.enableMinifyInReleaseBuilds': 'true',
      'android.enableShrinkResourcesInReleaseBuilds': 'true',
      'expo.useLegacyPackaging': 'true',
    };
    cfg.modResults = cfg.modResults.filter(item => item.type !== 'property' || !(item.key in optimizations));
    for (const [key, value] of Object.entries(optimizations)) {
      cfg.modResults.push({ type: 'property', key, value });
    }
    return cfg;
  });
};
