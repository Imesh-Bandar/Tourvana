# 🎨 Tourvana Visual Style Guide

## Complete Design Reference

---

## 🎨 Color Palette

### Primary Colors
```
Primary Orange:    #f97316  ██████  Used for: Buttons, links, highlights
Primary Dark:      #ea580c  ██████  Used for: Hover states, active states
Primary Light:     #fb923c  ██████  Used for: Backgrounds, subtle accents
```

### Secondary Colors
```
Pink:              #ec4899  ██████  Used for: Secondary buttons, accents
Pink Dark:         #db2777  ██████  Used for: Hover states
Violet:            #8b5cf6  ██████  Used for: Accent elements, admin
```

### Status Colors
```
Success:           #10b981  ██████  Used for: Success states, completed
Warning:           #f59e0b  ██████  Used for: Pending, warnings
Error:             #ef4444  ██████  Used for: Errors, cancelled
Info:              #3b82f6  ██████  Used for: Information, neutral
```

### Neutral Colors
```
Gray 900 (Text):   #111827  ██████  Used for: Headings, important text
Gray 700:          #374151  ██████  Used for: Body text
Gray 600:          #4b5563  ██████  Used for: Secondary text
Gray 500:          #6b7280  ██████  Used for: Placeholder text
Gray 400:          #9ca3af  ██████  Used for: Disabled text
Gray 200:          #e5e7eb  ██████  Used for: Borders
Gray 100:          #f3f4f6  ██████  Used for: Backgrounds
Gray 50:           #f9fafb  ██████  Used for: Page backgrounds
```

---

## 📐 Spacing Scale

### Visual Reference
```
xs  (4px)   |    ▪
sm  (8px)   |    ▪▪
md  (16px)  |    ▪▪▪▪
lg  (24px)  |    ▪▪▪▪▪▪
xl  (32px)  |    ▪▪▪▪▪▪▪▪
2xl (48px)  |    ▪▪▪▪▪▪▪▪▪▪▪▪
3xl (64px)  |    ▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪▪
```

### Usage Examples
- **xs (4px)**: Icon spacing, tight gaps
- **sm (8px)**: Small element spacing
- **md (16px)**: Standard element spacing
- **lg (24px)**: Card padding, section spacing
- **xl (32px)**: Large section spacing
- **2xl (48px)**: Major section padding
- **3xl (64px)**: Page section padding

---

## ✍️ Typography

### Font Family
**Roboto** - Available in: 300 (Light), 400 (Regular), 500 (Medium), 700 (Bold), 900 (Black)

### Text Sizes & Usage

```
text-xs    (12px)   - Captions, small labels
text-sm    (14px)   - Secondary text, descriptions
text-base  (16px)   - Body text, paragraphs
text-lg    (18px)   - Large body text
text-xl    (20px)   - Card titles, small headings
text-2xl   (24px)   - Section headings
text-3xl   (30px)   - Page sub-headings
text-4xl   (36px)   - Page headings
text-5xl   (48px)   - Hero headings
```

### Font Weight Usage
```
font-light    (300) - Subtle text, quotes
font-normal   (400) - Body text, paragraphs
font-medium   (500) - Emphasized text, labels
font-bold     (700) - Headings, important text
font-black    (900) - Hero headings, emphasis
```

---

## 🎴 Component Designs

### Modern Card
```
┌─────────────────────────────────────┐
│  [Image - h-56, rounded-t-2xl]     │
│                                     │
│  ┌───────────────────────────────┐ │
│  │  Content Area (p-6 to p-8)   │ │
│  │                               │ │
│  │  Title (text-xl, font-bold)  │ │
│  │  Description (text-sm)       │ │
│  │                               │ │
│  │  [Badge]  [Rating] ⭐ 4.5    │ │
│  │                               │ │
│  │  [Button - Gradient]         │ │
│  └───────────────────────────────┘ │
└─────────────────────────────────────┘
bg-white, rounded-2xl, shadow-lg
hover:shadow-2xl, transition-all
```

### Stat Card
```
┌─────────────────────────────┐
│  ┌──────┐                  │
│  │ 📊  │  [Icon 56x56]    │
│  └──────┘                  │
│                             │
│  Label (text-sm, gray-600) │
│  123 (text-4xl, bold)      │
│                             │
│  ─────────────────────────  │
│  Description (text-xs)      │
└─────────────────────────────┘
p-8, rounded-2xl, shadow-lg
```

### Button Styles
```
┌──────────────────────┐
│  🎫  Button Text    │  Primary Button
└──────────────────────┘
bg-gradient-to-r from-orange-500 to-orange-600
px-5, py-3, rounded-xl, font-bold

┌──────────────────────┐
│  👁️  View Details   │  Secondary Button
└──────────────────────┘
bg-white, border-2 border-orange-500
text-orange-600, px-5, py-3, rounded-xl
```

---

## 🎭 Emojis Reference

### Categories
```
Food/Restaurant:  🍔 🍽️ 👨‍🍳 🍴
Hotels:           🏨 🏛️ 🛏️
Events:           🎉 🎊 🎪 🎈
Tours:            🗺️ 🧳 🧭 ✈️
```

### Roles
```
Admin:            👑
Tourist:          ✈️
Tour Guide:       🧳
Food Provider:    👨‍🍳
Event Manager:    🎊
Hotel Manager:    🏛️
```

### Status
```
Pending:          ⏳
Confirmed:        ✅
In Progress:      🔄
Completed:        ✔️
Cancelled:        ❌
Rejected:         🚫
Active:           🟢
Inactive:         🔴
```

### Actions
```
Book:             🎫
View:             👁️
Edit:             ✏️
Delete:           🗑️
Search:           🔍
Filter:           🎯
Menu:             📋
Calendar:         📅
Location:         📍
Star/Rating:      ⭐
```

---

## 🌈 Gradient Combinations

### Category Gradients
```
Food:      from-orange-500 to-red-500      ████████
Event:     from-purple-500 to-pink-500     ████████
Hotel:     from-blue-500 to-cyan-500       ████████
Tour:      from-green-500 to-teal-500      ████████
Admin:     from-violet-500 to-purple-600   ████████
Tourist:   from-blue-500 to-indigo-600     ████████
```

### Background Gradients
```
Warm:      from-orange-50 via-pink-50 to-purple-50
Cool:      from-blue-50 via-cyan-50 to-teal-50
Admin:     from-gray-50 via-orange-50 to-pink-50
Neutral:   from-gray-50 to-gray-100
```

---

## 📦 Badge Styles

### Category Badges
```
┌─────────────┐
│ 🍔 Food    │  bg-orange-100, text-orange-700
└─────────────┘

┌─────────────┐
│ 🎉 Event   │  bg-purple-100, text-purple-700
└─────────────┘

┌─────────────┐
│ 🏨 Hotel   │  bg-blue-100, text-blue-700
└─────────────┘

┌─────────────┐
│ 🗺️ Tour    │  bg-green-100, text-green-700
└─────────────┘
```

### Status Badges
```
┌──────────────┐
│ ⏳ Pending  │  bg-yellow-100, text-yellow-700
└──────────────┘

┌────────────────┐
│ ✅ Confirmed  │  bg-blue-100, text-blue-700
└────────────────┘

┌────────────────┐
│ ✔️ Completed  │  bg-green-100, text-green-700
└────────────────┘

┌────────────────┐
│ ❌ Cancelled  │  bg-red-100, text-red-700
└────────────────┘
```

---

## 🎨 Shadow System

### Visual Examples
```
shadow-sm:    ▭ (Subtle, 1px blur)
shadow-md:    ▬ (Standard, 6px blur)
shadow-lg:    ▬ (Elevated, 15px blur)
shadow-xl:    ▬ (High, 25px blur)
shadow-2xl:   ▬ (Maximum, 50px blur)
```

### Usage
- **sm**: Subtle borders, hover states
- **md**: Standard cards, buttons
- **lg**: Important cards, modals
- **xl**: Floating elements, dropdowns
- **2xl**: Hero sections, major elements

---

## 📐 Border Radius

### Visual Examples
```
sm:    ▢  (6px)   - Small elements, badges
md:    ▢  (8px)   - Standard buttons, inputs
lg:    ▢  (12px)  - Buttons, small cards
xl:    ▢  (16px)  - Cards, containers
2xl:   ▢  (24px)  - Large cards, sections
full:  ●  (9999px) - Circular, pills
```

---

## 🖼️ Image Guidelines

### Unsplash Image Sizes
```
Small Cards:     400x300
Medium Cards:    600x400
Large Cards:     800x600
Hero Images:     1200x600
```

### Image Categories (Unsplash Keywords)
```
Food:        restaurant, food, cuisine, dining, meal
Hotels:      hotel, resort, luxury, accommodation, room
Events:      event, party, celebration, concert, venue
Tours:       travel, tourism, adventure, destination, landscape
```

### Fallback Strategy
```
1. Try Unsplash image
2. On error, hide image
3. Show emoji fallback
4. Apply gradient background
```

---

## 🎯 Layout Patterns

### Dashboard Header
```
┌───────────────────────────────────────────────┐
│  ┌────┐                                       │
│  │ 👑 │  Dashboard Title (text-4xl, bold)    │
│  └────┘  Subtitle (text-base)                │
│                                               │
│  [Tab 1] [Tab 2] [Tab 3]                    │
└───────────────────────────────────────────────┘
py-12, gradient background
```

### Stats Grid
```
┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐
│ [Icon]  │  │ [Icon]  │  │ [Icon]  │  │ [Icon]  │
│ Label   │  │ Label   │  │ Label   │  │ Label   │
│ 123     │  │ 456     │  │ 789     │  │ $1,234  │
│ ──────  │  │ ──────  │  │ ──────  │  │ ──────  │
│ Detail  │  │ Detail  │  │ Detail  │  │ Detail  │
└──────────┘  └──────────┘  └──────────┘  └──────────┘
grid-cols-4, gap-6
```

### Service Grid
```
┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐
│ Img │ │ Img │ │ Img │ │ Img │
│ ─── │ │ ─── │ │ ─── │ │ ─── │
│ Txt │ │ Txt │ │ Txt │ │ Txt │
│ Btn │ │ Btn │ │ Btn │ │ Btn │
└─────┘ └─────┘ └─────┘ └─────┘
grid-cols-4, gap-6
```

---

## ⚡ Animation Timings

```
Fast:      duration-200 (200ms)  - Hover effects, small changes
Standard:  duration-300 (300ms)  - Most transitions
Slow:      duration-500 (500ms)  - Large movements
Smooth:    ease-in-out           - Natural feeling
```

---

## 🎨 CSS Classes Quick Reference

### Spacing
```
p-4   = 1rem (16px)
p-6   = 1.5rem (24px)
p-8   = 2rem (32px)
mb-4  = margin-bottom: 1rem
gap-6 = 1.5rem grid gap
```

### Sizing
```
w-full    = width: 100%
h-56      = height: 14rem (224px)
max-w-7xl = max-width: 80rem
```

### Flexbox
```
flex items-center justify-between
flex-col gap-4
```

### Grid
```
grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4
gap-6
```

---

## 🎯 Design Principles

1. **Consistency** - Use the same patterns everywhere
2. **Hierarchy** - Clear visual importance
3. **Spacing** - Generous whitespace
4. **Contrast** - Readable text on backgrounds
5. **Feedback** - Visual response to actions
6. **Simplicity** - Clean, uncluttered design
7. **Responsiveness** - Works on all devices
8. **Accessibility** - Usable by everyone

---

## 📱 Responsive Breakpoints

```
Mobile:     < 640px    (1 column)
Tablet:     640-1024px (2 columns)
Desktop:    > 1024px   (3-4 columns)
Large:      > 1280px   (4+ columns)
```

---

## ✅ Quality Checklist

Before deploying a new component:
- [ ] Uses Roboto font
- [ ] Includes Unsplash images with fallbacks
- [ ] Has appropriate emojis
- [ ] Uses consistent spacing (p-6 to p-8)
- [ ] Applies rounded-2xl to cards
- [ ] Includes hover effects
- [ ] Has gradient backgrounds
- [ ] Works on mobile devices
- [ ] Has proper color contrast
- [ ] Includes loading states

---

**This style guide ensures consistency across the entire Tourvana platform!**

For implementation details, see `QUICK_START_DESIGN.md`
