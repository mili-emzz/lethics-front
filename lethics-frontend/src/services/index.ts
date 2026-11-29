import {
  IAuthService,
  IModulosService,
  ICierreService,
  IProgresoService,
  IIASimuladorService
} from "@/services/contracts";
import {
  apiAuthService,
  apiModulosService,
  apiCierreService,
  apiProgresoService,
  apiIaSimuladorService
} from "@/services/api";
import {
  mockAuthService,
  mockModulosService,
  mockCierreService,
  mockProgresoService,
  mockIaSimuladorService
} from "@/services/mocks";

export const esModoMock = process.env.NEXT_PUBLIC_API_MODE === "mock";

export const authService: IAuthService = esModoMock ? mockAuthService : apiAuthService;
export const modulosService: IModulosService = esModoMock ? mockModulosService : apiModulosService;
export const cierreService: ICierreService = esModoMock ? mockCierreService : apiCierreService;
export const progresoService: IProgresoService = esModoMock
  ? mockProgresoService
  : apiProgresoService;
export const iaSimuladorService: IIASimuladorService = esModoMock
  ? mockIaSimuladorService
  : apiIaSimuladorService;
