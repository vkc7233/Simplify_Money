# Features Documentation

## Core Features

### 1. Real-Time Price Display

The app displays live prices for four major precious metals:

- **Gold (24K)**: Current spot price in USD
- **Silver**: Current spot price in USD
- **Platinum**: Current spot price in USD
- **Palladium**: Current spot price in USD

Each metal price includes:
- Current price with proper currency formatting
- Percentage change indicator
- Trend direction (up/down arrow)
- Last update timestamp
- Visual metal-specific color coding

### 2. Auto-Refresh System

Intelligent auto-refresh mechanism:

- **Interval**: Refreshes data every 30 seconds
- **Toggle Control**: Enable/disable via switch in header
- **Visual Indicator**: Shows auto-refresh status at bottom
- **Smart Cleanup**: Properly cleans up timers on unmount
- **Background Updates**: Continues fetching when enabled

Technical Implementation:
```typescript
// Auto-refresh runs via useEffect with interval
useEffect(() => {
  if (autoRefreshEnabled) {
    intervalRef.current = setInterval(() => {
      fetchData();
    }, AUTO_REFRESH_INTERVAL);
  }
  return () => clearInterval(intervalRef.current);
}, [autoRefreshEnabled, fetchData]);
```

### 3. Manual Refresh Options

Multiple ways to manually refresh data:

**Pull-to-Refresh**
- Standard mobile gesture
- Pull down on the list
- Visual loading spinner
- Haptic feedback

**Refresh Button**
- Dedicated button in header
- Instant refresh trigger
- Visual feedback on press

### 4. Detailed Metal View

Tap any metal card to see comprehensive details:

**Price Information**
- Current price (large, prominent display)
- Percentage change with trend indicator
- Last updated timestamp

**Market Data**
- Open price
- Previous close
- Day high (green color)
- Day low (red color)
- Currency

**Visual Elements**
- Large metal icon with color coding
- Trend arrows (up/down)
- Color-coded change indicators
- Organized data rows

### 5. Dark Mode Support

Automatic theme adaptation:

**Light Mode**
- Bright, clean interface
- High contrast for readability
- Professional white backgrounds
- Dark text on light backgrounds

**Dark Mode**
- Easy on the eyes
- Proper contrast ratios
- Dark backgrounds with light text
- Adjusted shadow depths

**Implementation**
```typescript
const colorScheme = useColorScheme();
const theme = colors[colorScheme === 'dark' ? 'dark' : 'light'];
```

### 6. Error Handling

Comprehensive error management:

**Network Errors**
- Detects no internet connection
- Shows user-friendly message
- Provides retry button

**API Errors**
- Handles timeout scenarios
- Manages failed requests
- Falls back to mock data

**Loading States**
- Initial load spinner
- Refresh indicators
- Skeleton loaders (ready to implement)

**Error Display**
- Clear error messages
- Visual error icon
- Retry functionality
- Non-blocking errors (banner at top)

### 7. Type Safety

Complete TypeScript coverage:

**Interfaces**
```typescript
interface MetalPrice {
  symbol: string;
  name: string;
  price: number;
  currency: string;
  timestamp: string;
  changePercent?: number;
  open?: number;
  previousClose?: number;
  dayHigh?: number;
  dayLow?: number;
}
```

**Type Guards**
- Proper type checking
- No `any` types
- Full IntelliSense support

### 8. Professional UI/UX

Enterprise-grade interface design:

**Card-Based Layout**
- Clean metal cards
- Soft shadows
- Rounded corners
- Press animations

**Typography**
- Clear hierarchy
- Multiple font weights
- Proper sizing
- Consistent spacing

**Colors**
- Professional color palette
- Semantic colors (success/error)
- Metal-specific accent colors
- Theme-aware colors

**Spacing**
- 8px grid system
- Consistent padding
- Proper margins
- Comfortable touch targets

**Animations**
- Press feedback (opacity)
- Smooth transitions
- Loading indicators
- State changes

## Technical Features

### Architecture

**Clean Separation**
- API layer isolated
- Business logic in hooks
- UI components reusable
- Constants centralized

**State Management**
- Custom hooks pattern
- Minimal re-renders
- Proper cleanup
- Memory efficient

**Error Boundaries**
- Graceful degradation
- User-friendly errors
- No app crashes

### Performance

**Optimizations**
- Memoized callbacks
- Efficient updates
- Smart re-renders
- Proper dependencies

**Bundle Size**
- Tree-shaking enabled
- Minimal dependencies
- Optimized imports

## Mock Data System

Realistic fallback data:

**Features**
- Generates realistic prices
- Random variance for realism
- Includes all data fields
- Simulates API delay

**Configuration**
```typescript
const USE_MOCK_DATA = true; // Toggle in metalsApi.ts
```

**Mock Data Generation**
```typescript
const generateMockData = (): MetalPrice[] => {
  // Generates realistic prices with variance
  // Includes all required fields
  // Simulates real market data
};
```

## Utility Functions

### Formatters

**Currency Formatting**
```typescript
formatCurrency(2045.50, 'USD') // $2,045.50
```

**Percentage Formatting**
```typescript
formatPercentage(2.5) // +2.50%
formatPercentage(-1.8) // -1.80%
```

**Time Formatting**
```typescript
formatRelativeTime(timestamp) // "2 minutes ago"
formatTimestamp(timestamp) // "Feb 16, 2026, 10:30 AM"
```

**Color Helpers**
```typescript
getMetalColor('Gold') // #FFD700
```

## Navigation

**Stack Navigation**
- Home screen (tabs)
- Details screen (modal)

**Smooth Transitions**
- Native animations
- Proper back button
- State preservation

**Type-Safe Routes**
```typescript
router.push({
  pathname: '/details',
  params: { symbol: 'XAU' },
});
```

## Future-Ready

The app is built to easily add:

- Price charts
- Historical data
- Notifications
- Favorites
- Multiple currencies
- Export functionality
- Widget support
- Authentication

Each feature can be added without major refactoring due to the clean architecture.

