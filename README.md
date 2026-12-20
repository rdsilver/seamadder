# seamadder
https://rdsilver.github.io/seamadder/

The default speed targets 480 seams per second (8× the original pace on
a 60 Hz display). Set `?speed=1` for the original pace or `?speed=16` for
twice the new default. Values from 1 to 32 are supported. The animation
slows down if the device needs more time to draw each frame.

To run locally, start `python3 -m http.server 3000` in this directory and open
http://localhost:3000/. The browser loads the JavaScript modules over HTTP.

Run the tests with `node --test` (Node.js 22.7+).
