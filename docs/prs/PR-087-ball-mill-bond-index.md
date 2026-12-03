# PR #87: Ball Mill & Bond Work Index Comminution Lab

- **Backend**: `BallMillService` implementing Bond's Third Law of Comminution (`W = 10 * W_i * (1/sqrt(P80) - 1/sqrt(F80))`), shaft/motor power, and reduction ratio.
- **API**: `POST /api/v1/chemistry/ball-mill/simulate`
- **Frontend**: `BallMillWorkstation` registered as Rig #87 in `VirtualLabPage.tsx`.
