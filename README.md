# Ben Chislett - Portfolio Website

A modern, professional portfolio website showcasing my software development work, projects, and experience.

## Features

- **Responsive Design**: Looks great on desktop, tablet, and mobile devices
- **Modern UI**: Clean, professional design with smooth animations
- **Project Showcase**: Featured projects with descriptions and technology stacks
- **Professional Resume**: Dedicated resume page with print/PDF export functionality
- **Easy Navigation**: Smooth scrolling between sections

## Structure

- `index.html` - Main portfolio page with sections:
  - Hero/Landing
  - About Me
  - Featured Projects
  - Technical Skills
  - Professional Experience Timeline
  - Contact Information

- `resume.html` - Printable resume page with traditional formatting

- `images/` - Directory for project screenshots and profile images

## Technologies Used

- HTML5
- CSS3 (with CSS Grid and Flexbox)
- Vanilla JavaScript
- Responsive Design
- Print-optimized styles

## Customization

### Adding Project Images

Replace the placeholder project images by:
1. Adding images to the `images/projects/` directory
2. Updating the `.project-image` div in `index.html` with:
   ```html
   <img src="images/projects/your-image.jpg" alt="Project Name" style="width: 100%; height: 250px; object-fit: cover;">
   ```

### Adding Your Photo

Replace the circular placeholder in the About section:
1. Add your photo to `images/` directory
2. Update the `.about-image .placeholder` div with:
   ```html
   <img src="images/your-photo.jpg" alt="Ben Chislett" style="width: 300px; height: 300px; border-radius: 50%; object-fit: cover;">
   ```

### Color Scheme

The color scheme is defined in CSS variables at the top of the stylesheet:
- `--primary-color`: Dark blue-gray (#2c3e50)
- `--secondary-color`: Bright blue (#3498db)
- `--accent-color`: Red (#e74c3c)

Modify these in the `:root` selector to change the entire color scheme.

## Deployment

This is a static website that can be hosted on:
- GitHub Pages
- Netlify
- Vercel
- Any static hosting service

For GitHub Pages:
1. Push to GitHub repository
2. Go to Settings → Pages
3. Select branch and root directory
4. Your site will be live at `https://yourusername.github.io/repository-name/`

## Contact

- Email: benchislett@gmail.com
- Phone: (709) 689-2373
- Location: St. John's, NL

---

© 2025 Ben Chislett. All rights reserved.
