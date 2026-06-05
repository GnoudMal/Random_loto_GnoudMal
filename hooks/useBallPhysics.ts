import { useEffect, useRef, useState } from 'react';
import { BallData, GameState } from '../types';
import { getRandomColor } from '../utils/rng';

const CAGE_RADIUS = 160; // Needs to match UI container roughly
const BALL_RADIUS = 24;
const FRICTION = 0.99;
const WALL_BOUNCE = 0.7;

export const useBallPhysics = (
  gameState: GameState,
  ballCount: number,
  singleColor: boolean,
  baseColor: string
) => {
  const [balls, setBalls] = useState<BallData[]>([]);
  const requestRef = useRef<number>();
  const ballsRef = useRef<BallData[]>([]);

  // Initialize balls
  useEffect(() => {
    const newBalls: BallData[] = [];
    for (let i = 0; i < ballCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * (CAGE_RADIUS - BALL_RADIUS);
      newBalls.push({
        id: i,
        x: Math.cos(angle) * r,
        y: Math.sin(angle) * r,
        vx: 0,
        vy: 0,
        color: singleColor ? baseColor : getRandomColor(),
        rotation: Math.random() * 360,
      });
    }
    ballsRef.current = newBalls;
    setBalls(newBalls);
  }, [ballCount, singleColor, baseColor, gameState === GameState.IDLE]);

  // Physics Loop
  const animate = () => {
    const currentBalls = ballsRef.current;
    
    // Config based on state
    let speedMultiplier = 0;
    let jitter = 0;
    
    if (gameState === GameState.SPINNING) {
      speedMultiplier = 1.5; // High chaos
    } else if (gameState === GameState.CHOOSE) {
      speedMultiplier = 0.05; // Drifting
      jitter = 0.2; // Nervous vibration
    } else {
      // Frozen for other states (CONFIRM/REVEAL handled by animations)
      // We stop the physics loop update for positions, but we might keep render
      if (gameState !== GameState.IDLE) {
          // Keep loop running but minimal movement to prevent jumpiness before transition
          speedMultiplier = 0;
      }
    }

    if (speedMultiplier > 0 || jitter > 0) {
      const updatedBalls = currentBalls.map((ball) => {
        let { x, y, vx, vy, rotation } = ball;

        // Apply forces
        if (gameState === GameState.SPINNING) {
          // Add random energy to keep them spinning
          vx += (Math.random() - 0.5) * 2;
          vy += (Math.random() - 0.5) * 2;
          // Gravity-ish swirl
          const angle = Math.atan2(y, x);
          vx += Math.cos(angle + Math.PI / 2) * 0.5;
          vy += Math.sin(angle + Math.PI / 2) * 0.5;
        } else if (gameState === GameState.CHOOSE) {
             // Jitter
             vx += (Math.random() - 0.5) * jitter;
             vy += (Math.random() - 0.5) * jitter;
        }

        // Apply Velocity
        vx *= FRICTION;
        vy *= FRICTION;
        
        // Cap velocity
        const maxV = gameState === GameState.SPINNING ? 25 : 2;
        const currentSpeed = Math.sqrt(vx*vx + vy*vy);
        if (currentSpeed > maxV) {
            vx = (vx / currentSpeed) * maxV;
            vy = (vy / currentSpeed) * maxV;
        }

        x += vx * speedMultiplier;
        y += vy * speedMultiplier;
        rotation += (vx + vy) * 2;

        // Collision with Cage Walls (Circle)
        const dist = Math.sqrt(x * x + y * y);
        if (dist > CAGE_RADIUS - BALL_RADIUS) {
          const angle = Math.atan2(y, x);
          const tx = Math.cos(angle) * (CAGE_RADIUS - BALL_RADIUS);
          const ty = Math.sin(angle) * (CAGE_RADIUS - BALL_RADIUS);
          
          x = tx;
          y = ty;
          
          // Reflect velocity
          const nx = x / dist;
          const ny = y / dist;
          const dot = vx * nx + vy * ny;
          vx = (vx - 2 * dot * nx) * WALL_BOUNCE;
          vy = (vy - 2 * dot * ny) * WALL_BOUNCE;
        }

        return { ...ball, x, y, vx, vy, rotation };
      });
      
      ballsRef.current = updatedBalls;
      setBalls(updatedBalls);
    }

    requestRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState]);

  return balls;
};
