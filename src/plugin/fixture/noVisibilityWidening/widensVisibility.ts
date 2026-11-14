export class Base {
  protected static protectedStaticMember = 'base'
  protected protectedMember(): string {
    return 'base'
  }
}

export class ShouldFlagProtectedToPublic extends Base {
  static override protectedStaticMember = 'widened'
  override protectedMember(): string {
    return 'widened'
  }
}

export class Middle extends Base {}

export class ShouldFlagGrandparentStatic extends Middle {
  static override protectedStaticMember = 'widened past a middle class'
}
