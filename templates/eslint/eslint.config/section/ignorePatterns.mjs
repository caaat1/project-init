// @ts-check
import { profile } from '../profile.mjs'

// ===== IGNORE PATTERNS FOR ALL FILES =====
// Universal ignores (house style); repo-specific globs come from profile.extraIgnores.
/** @type {import('eslint').Linter.Config} */
export const ignorePatterns = {
  ignores: [
    '.eslintcache',
    '**/&*',
    '**/&*/**',
    '**/-*',
    '**/-*/**',
    '**/.temp/**',
    '**/.tmp/**',
    '**/temp/**',
    '**/tmp/**',
    'build/**/*',
    'dist/**/*',
    'node_modules/**/*',
    'src/**/*.bmp',
    'src/**/*.css',
    'src/**/*.gif',
    'src/**/*.html',
    'src/**/*.ico',
    'src/**/*.jpeg',
    'src/**/*.jpg',
    'src/**/*.json',
    'src/**/*.less',
    'src/**/*.md',
    'src/**/*.png',
    'src/**/*.sass',
    'src/**/*.scss',
    'src/**/*.svg',
    'src/**/*.webp',
    'src/**/*.xml',
    'src/**/*.yaml',
    'src/**/*.yml',
    ...profile.extraIgnores,
  ],
}
