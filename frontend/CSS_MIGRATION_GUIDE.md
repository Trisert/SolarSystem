# CSS Migration Guide: From Tailwind to CSS Modules

## Overview
Phase 2 of the React migration is complete! We've successfully converted all Tailwind CSS patterns to a modular CSS architecture. This guide explains how to use the new system.

## New CSS Architecture

### 1. Design System (`src/styles/design-system.css`)
- **CSS Custom Properties**: All colors, spacing, typography, and animations
- **Theme Variables**: Consistent design tokens for the space theme
- **Responsive Breakpoints**: Standardized breakpoints for all screen sizes
- **Glassmorphism Effects**: Optimized backdrop blur and transparency

### 2. CSS Modules Structure
Each component has its own CSS module:

- **`App.module.css`** - Main layout, panels, and global app styles
- **`Search.module.css`** - Complex search dropdown with adaptive layouts
- **`Controls.module.css`** - Control panel, forms, buttons, and interactions
- **`PlanetInfo.module.css`** - Planet information displays and data visualization
- **`Loading.module.css`** - Loading screens, spinners, and animation states

### 3. Responsive System (`src/styles/responsive.css`)
- **Breakpoint Classes**: Responsive utilities for all screen sizes
- **Touch Optimization**: Mobile-first touch targets and gestures
- **Adaptive Layouts**: Container and grid systems

## How to Use CSS Modules

### Importing Styles
```jsx
import React from 'react';
import styles from '../styles/App.module.css';

const MyComponent = () => {
  return (
    <div className={styles.app}>
      <div className={styles.panel}>
        <h3>Styled Panel</h3>
      </div>
    </div>
  );
};
```

### Class Naming Conventions
- CSS modules use **camelCase** for class names
- Generated class names follow the pattern: `[name]__[local]___[hash]`
- No more BEM or complex naming conventions needed

### Responsive Classes
```jsx
<div className={`${styles.panel} ${styles.hideOnMobile}`}>
  Hidden on mobile
</div>

<div className={`${styles.panel} ${styles.flexColMobile}`}>
  Column on mobile, row on desktop
</div>
```

## Component Migration Examples

### Before (Tailwind Classes)
```jsx
<div className="relative bg-black/40 backdrop-blur-2xl border border-white/18 rounded-2xl p-4">
  <h3 className="text-lg font-bold text-blue-400 mb-4">Title</h3>
  <button className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded transition-colors">
    Button
  </button>
</div>
```

### After (CSS Modules)
```jsx
import styles from './styles/Controls.module.css';

<div className={styles.panel}>
  <h3 className={styles.panelTitle}>Title</h3>
  <button className={styles.primaryButton}>
    Button
  </button>
</div>
```

## Available Classes by Module

### App.module.css
- `.app` - Main app container
- `.canvasContainer` - Three.js canvas wrapper
- `.uiOverlay` - UI overlay positioning
- `.panel` - Base panel styling
- `.controlsPanel` - Controls panel positioning
- `.infoPanel` - Info panel positioning

### Search.module.css
- `.container` - Search input container
- `.searchInput` - Search input field
- `.dropdown` - Search dropdown container
- `.backdrop` - Modal backdrop
- `.filters` - Filter pills container
- `.filterPill` - Individual filter pills
- `.suggestions` - Search results container
- `.resultItem` - Individual search result

### Controls.module.css
- `.container` - Controls container
- `.controlGroup` - Form control group
- `.label` - Form labels
- `.rangeInput` - Range sliders
- `.button` - Base button styles
- `.primaryButton` - Primary action buttons
- `.secondaryButton` - Secondary buttons

### PlanetInfo.module.css
- `.container` - Planet info container
- `.header` - Info panel header
- `.planetName` - Planet name styling
- `.planetDetails` - Planet details grid
- `.detailGroup` - Individual detail groups
- `.quickActions` - Action buttons container

### Loading.module.css
- `.loadingScreen` - Full-screen loading
- `.loader` - Spinner animation
- `.skeleton` - Loading skeleton
- `.progressBar` - Progress indicators

## Design System Variables

### Colors
```css
color: var(--color-primary);           /* #3b82f6 */
color: var(--color-success);           /* #22c55e */
background: var(--glass-bg);           /* rgba(15, 23, 42, 0.85) */
border-color: var(--glass-border);     /* rgba(100, 116, 139, 0.2) */
```

### Spacing
```css
padding: var(--space-4);               /* 16px */
margin: var(--space-6);                /* 24px */
gap: var(--space-3);                   /* 12px */
```

### Typography
```css
font-size: var(--text-sm);             /* 14px */
font-weight: var(--font-semibold);     /* 600 */
line-height: var(--leading-normal);    /* 1.5 */
```

### Effects
```css
backdrop-filter: var(--glass-blur);    /* blur(8px) */
box-shadow: var(--shadow-lg);          /* 0 8px 16px rgba(0, 0, 0, 0.15) */
border-radius: var(--radius-xl);       /* 12px */
```

## Responsive Utilities

### Breakpoint Classes
```jsx
{/* Hide on mobile, show on desktop */}
<div className={`${styles.hideOnMobile}`}>Desktop only</div>

{/* Show on mobile, hide on desktop */}
<div className={`${styles.showOnMobile}`}>Mobile only</div>
```

### Layout Classes
```jsx
{/* Column on mobile, row on desktop */}
<div className={`${styles.flexColMobile}`}>
  <div>Item 1</div>
  <div>Item 2</div>
</div>

{/* Responsive grid */}
<div className={`${styles.gridMobile1}`}>
  <div>Grid item</div>
</div>
```

### Touch Optimization
```jsx
{/* Minimum touch target for mobile */}
<button className={`${styles.actionButton} ${styles.touchTarget}`}>
  Touch-friendly button
</button>
```

## Animation Classes

### Built-in Animations
```css
/* In your CSS module */
@keyframes widgetEntrance {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.animatedWidget {
  animation: widgetEntrance 0.3s ease-out;
}
```

## Performance Optimizations

### GPU Acceleration
```css
.gpuAccelerated {
  transform: translateZ(0);
  backface-visibility: hidden;
  perspective: 1000px;
}
```

### Reduced Motion Support
The design system automatically respects `prefers-reduced-motion` and disables animations when requested.

### Custom Scrollbars
```css
/* Applied automatically to scrollable elements */
.customScrollbar::-webkit-scrollbar {
  width: 6px;
}
```

## Migration Checklist

### For Each Component:
1. [ ] Import the appropriate CSS module
2. [ ] Replace Tailwind classes with CSS module classes
3. [ ] Use design system variables for custom styles
4. [ ] Add responsive utilities where needed
5. [ ] Test on mobile and desktop
6. [ ] Verify animations and transitions

### Remove Tailwind Dependencies:
1. [ ] Remove `@tailwind` directives
2. [ ] Remove `tailwindcss` from package.json dependencies
3. [ ] Delete `tailwind.config.js` if exists
4. [ ] Update PostCSS configuration

## Browser Compatibility

- **Modern Browsers**: Full support for CSS modules, custom properties, and backdrop-filter
- **Fallbacks**: Graceful degradation for older browsers
- **Performance**: Optimized for 60fps animations and smooth scrolling

## Development Tips

### CSS Modules Debugging
```jsx
// To see generated class names in development
console.log(styles); // Logs all available classes

// For dynamic class combining
const classNames = (...classes) => classes.filter(Boolean).join(' ');

<button className={classNames(styles.button, isActive && styles.active)}>
  Dynamic Button
</button>
```

### Design System Usage
```jsx
// Use CSS custom properties for inline styles when needed
<div style={{
  background: 'var(--glass-bg)',
  border: `1px solid var(--glass-border)`,
  borderRadius: 'var(--radius-xl)'
}}>
  Custom styled element
</div>
```

## Three.js Compatibility

✅ **Verified Compatible**: The CSS module system does not interfere with Three.js rendering
- Canvas elements remain unaffected
- Performance optimizations maintained
- 3D animations continue smoothly
- No z-index conflicts with WebGL canvas

## Next Steps

1. **Update Components**: Migrate existing React components to use CSS modules
2. **Remove Old CSS**: Delete `components.css` and other Tailwind files
3. **Test Thoroughly**: Verify all responsive layouts and animations
4. **Performance Audit**: Monitor bundle size and runtime performance
5. **Documentation**: Document component-specific styling patterns

## Support

For questions about the CSS migration:
- Check the design system variables in `design-system.css`
- Refer to component-specific modules for class names
- Use responsive utilities from `responsive.css`
- Test with Chrome DevTools for responsive debugging