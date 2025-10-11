export interface UseCase<TRequest, TResponse> {
  execute(request: TRequest): Promise<TResponse>;
}

export interface UseCaseWithoutRequest<TResponse> {
  execute(): Promise<TResponse>;
}
