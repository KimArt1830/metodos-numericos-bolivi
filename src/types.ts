/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Shared types for all Numerical Methods Escenarios

export interface IterationData {
  iteration: number;
  [key: string]: number | string;
}

export interface ScenarioResult {
  success: boolean;
  message?: string;
  solution?: number[];
  iterations?: IterationData[];
  errorHistory?: number[];
}

export interface ODEPoint {
  t: number;
  val: number;
  valHeun?: number;
  valRK4?: number;
}

export interface SystemODEPoint {
  t: number;
  N: number;
  M: number;
  D: number;
  N_Heun?: number;
  M_Heun?: number;
  D_Heun?: number;
}

export interface InterpolationPoint {
  x: number;
  y: number;
}

export interface IntegratedPoint {
  x: number;
  y: number;
  area: number;
}
