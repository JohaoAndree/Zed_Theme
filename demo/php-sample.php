<?php
// Muestra sintetica PHP para tags embebidos, namespaces, tipos y variables.
namespace ZedCarbon\Metrics;

final class ContrastAuditor
{
    private int $minRatio;

    public function __construct(int $minRatio = 5)
    {
        $this->minRatio = $minRatio;
    }

    /**
     * @param array<int, string> $tokens
     * @return array<int, string>
     */
    public function normalize(array $tokens, bool $isStrict): array
    {
        $prefix = $isStrict ? 'aa-' : 'info-';
        return array_map(
            static fn(string $token): string => $prefix . strtolower($token),
            $tokens,
        );
    }
}
