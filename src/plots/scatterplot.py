import json, io, base64
import matplotlib
import matplotlib.pyplot as plt
from js import document, window
matplotlib.use('agg') 

# Loads data from react
data = json.loads(window.__pyodideData)

# Get data for graph
highscore = [d['highscore'] for d in data]
gamesPlayed = [d['gamesPlayed'] for d in data]

# Creates bar chart
fig, ax = plt.subplots(figsize=(6, 4))
ax.scatter(gamesPlayed, highscore, color='skyblue', edgecolor='blue')
ax.set_title('Games played vs Highscores')
ax.set_ylabel('Highscore')
plt.xticks(rotation=45)

# Creates image of graph
buf = io.BytesIO()
fig.savefig(buf, format='png', bbox_inches='tight')
buf.seek(0)
img_b64 = base64.b64encode(buf.read()).decode('utf-8')
plt.close(fig)

# Adds to page
target = document.getElementById('pyodide-scatterplot')
target.innerHTML = f'<img src="data:image/png;base64,{img_b64}" alt="Scatter plot of highscores vs games played" />'