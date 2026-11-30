import type { MatchesResponseData } from '@coy/shared';
import type { MatchRepository } from '../repositories/match.repository';
import { AppError } from '../utils/AppError';

export class MatchService {
  constructor(private readonly matchRepository: MatchRepository) {}

  async getMatchesForUser(userId: string): Promise<MatchesResponseData> {
    const matches = await this.matchRepository.findMatchesForUser(userId);
    return {
      matches,
      total: matches.length,
    };
  }

  /** Removes a match (and its chat). Nobody is told; the other person simply stops showing up. */
  async unmatch(matchId: string, userId: string): Promise<{ unmatched: true }> {
    const match = await this.matchRepository.findMatchForUser(matchId, userId);
    if (!match) {
      throw AppError.notFound(`Match '${matchId}' not found`);
    }
    await this.matchRepository.deleteMatch(matchId);
    return { unmatched: true };
  }
}
