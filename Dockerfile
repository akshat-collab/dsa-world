FROM nginx:alpine

# Copy static files to nginx html directory
COPY index.html style.css auth.js app.js /usr/share/nginx/html/
COPY visualizers/ /usr/share/nginx/html/visualizers/

# Optional: custom nginx config for SPA routing (hash-based routing works without)
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
