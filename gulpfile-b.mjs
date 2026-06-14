import gulp from "gulp";
import autoprefixer from "gulp-autoprefixer";
import browsersync from "browser-sync";
import concat from "gulp-concat";
import CleanCSS from "gulp-clean-css";
import del from "del";
import fileinclude from "gulp-file-include";
import npmdist from "gulp-npm-dist";
import newer from "gulp-newer";
import rename from "gulp-rename";
import rtlcss from "gulp-rtlcss";
import sourcemaps from "gulp-sourcemaps";
import gulpSass from "gulp-sass";
import sassCompiler from "sass";
import uglify from "gulp-uglify";
import rev from "gulp-rev";
import revReplace from "gulp-rev-replace";

const { src, dest, series, parallel, watch } = gulp;
const sass = gulpSass(sassCompiler);

const paths = {
    baseSrc: "src/",
    baseDist: "dist/",
    baseDistAssets: "dist/assets/",
    baseSrcAssets: "src/assets/",
};

// Clean old files
const clean = (done) => {
    del.sync(paths.baseDist);
    done();
};

// Cache Busting: Rename CSS & JS Files
const revFiles = () => {
    return src([`${paths.baseDistAssets}css/*.css`, `${paths.baseDistAssets}js/*.js`])
        .pipe(rev()) // Add hash to filenames
        .pipe(dest(paths.baseDistAssets)) // Save new hashed files
        .pipe(rev.manifest()) // Generate manifest file
        .pipe(dest(paths.baseDistAssets));
};

// Replace Hashed Filenames in HTML
const revReplaceFiles = () => {
    return src(`${paths.baseDist}**/*.html`)
        .pipe(revReplace({ manifest: src(`${paths.baseDistAssets}rev-manifest.json`, { allowEmpty: true }) }))
        .pipe(dest(paths.baseDist));
};

// Process SCSS
const scss = () => {
    return src([`${paths.baseSrcAssets}scss/**/*.scss`, `!${paths.baseSrcAssets}scss/icons.scss`])
        .pipe(sourcemaps.init())
        .pipe(sass.sync())
        .pipe(autoprefixer({ overrideBrowserslist: ["last 2 versions"] }))
        .pipe(dest(`${paths.baseDistAssets}css/`))
        .pipe(CleanCSS())
        .pipe(rename({ suffix: ".min" }))
        .pipe(sourcemaps.write("./"))
        .pipe(dest(`${paths.baseDistAssets}css/`));
};

// Process JavaScript
const javascript = () => {
    return src(`${paths.baseSrcAssets}js/**/*.js`)
        .pipe(uglify())
        .pipe(dest(`${paths.baseDistAssets}js/`));
};

// Copy HTML files
const html = () => {
    return src([`${paths.baseSrc}*.html`, `${paths.baseSrc}*.ico`, `${paths.baseSrc}*.png`])
        .pipe(fileinclude({ prefix: "@@", basepath: "@file", indent: true }))
        .pipe(dest(paths.baseDist));
};

// Live Browser Reload
const initBrowserSync = (done) => {
    browsersync.init({
        startPath: "/index.html",
        notify: false,
        server: { baseDir: paths.baseDist },
    });
    done();
};

// Watch Files
const watchFiles = () => {
    watch(`${paths.baseSrc}**/*.html`, series(html, revReplaceFiles, browsersync.reload));
    watch(`${paths.baseSrcAssets}js/**/*.js`, series(javascript, revFiles, revReplaceFiles, browsersync.reload));
    watch(`${paths.baseSrcAssets}scss/**/*.scss`, series(scss, revFiles, revReplaceFiles, browsersync.reload));
};

// Production Build
export default series(
    clean,
    html,
    parallel(javascript, scss),
    revFiles,
    revReplaceFiles,
    parallel(watchFiles, initBrowserSync)
);

// Build Only
export const build = series(
    clean,
    html,
    parallel(javascript, scss),
    revFiles,
    revReplaceFiles
);
